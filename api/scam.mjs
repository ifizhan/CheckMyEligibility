import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { isIP } from 'node:net';
import model from '../ml/model.json' with { type: 'json' };
import { phishingScore, urlFeatures } from '../ml/url-features.mjs';
import { lookupReputation } from '../integrations/url-reputation.mjs';

const official = new Set(['scholarships.gov.in', 'nsp.gov.in', 'ssp.postmatric.karnataka.gov.in']);
const messageRules = [
  [/\b(?:share|send|enter|provide|tell)\b.{0,55}\b(?:otp|one.time password)\b/iu, 'The message appears to request a one-time password.', true],
  [/\b(?:share|send|enter|provide)\b.{0,55}\b(?:bank password|card pin|cvv|banking credentials)\b/iu, 'The message appears to request banking credentials.', true],
  [/\b(?:registration fee|processing fee|advance payment|refundable deposit)\b/iu, 'The message mentions a fee or deposit. Verify any charges directly with the provider.', false],
  [/\b(?:guaranteed scholarship|guaranteed selection|100% guaranteed)\b/iu, 'The message claims a guaranteed award or selection.', false],
  [/\b(?:act now|claim now|limited time|last chance|apply immediately)\b/iu, 'The message uses language that pressures you to act quickly.', false],
  [/(ಒಟಿಪಿ|ಬ್ಯಾಂಕ್ ಗುಪ್ತಪದ)/u, 'The message mentions an OTP or banking password.', false],
  [/(ನೋಂದಣಿ ಶುಲ್ಕ|ಮುಂಗಡ ಹಣ|ತಕ್ಷಣ ಅರ್ಜಿ)/u, 'The message mentions an advance fee or pressures readers to act.', false]
];

export function analyze(kind, value) {
  const input = value.trim();
  const warnings = [];
  const checks = [];
  let highRisk = false;
  let host = null;
  if (kind === 'url') {
    if (!/^https?:\/\//i.test(input) || /[\s\\]/u.test(input)) throw new Error('Enter a complete HTTP or HTTPS URL.');
    const url = new URL(input);
    host = url.hostname.toLowerCase().replace(/\.$/, '');
    checks.push(url.protocol === 'https:' ? 'The URL specifies HTTPS. The certificate was not inspected.' : 'The URL specifies unencrypted HTTP.');
    checks.push(official.has(host) ? 'The hostname matches a listed scholarship portal.' : 'The hostname did not match a listed scholarship portal.');
    checks.push('A trained classifier screened the URL structure.');
    if (!official.has(host) && phishingScore(urlFeatures(url), model.weights) >= model.threshold) {
      warnings.push('The URL structure resembles phishing examples in the training data. Verify the destination independently.');
    }
    if (url.username || url.password) {
      highRisk = true;
      warnings.push('The URL embeds credentials that may disguise its actual destination.');
    }
    if (url.protocol === 'http:') warnings.push('The link uses unencrypted HTTP.');
    if (isIP(host.replace(/^\[|\]$/g, ''))) warnings.push('The destination is an IP address instead of a named website.');
    if (host.split('.').some(label => label.startsWith('xn--'))) warnings.push('The domain contains encoded international characters. Check for lookalike letters.');
    if (!official.has(host) && /scholarships[.-]gov|nsp[.-]gov|ssp[.-]postmatric/i.test(host)) warnings.push('The hostname resembles a listed scholarship portal but does not match it.');
    if (url.port) warnings.push('The link specifies a non-default port.');
    if ([...url.searchParams.values()].some(part => /^(?:https?:)?\/\//i.test(part))) warnings.push('The URL contains a second destination. Redirects were not followed.');
  } else {
    for (const [pattern, warning, severe] of messageRules) {
      if (!pattern.test(input)) continue;
      warnings.push(warning);
      highRisk ||= severe;
    }
    checks.push('Checked wording for payment, credential, urgency and award claims. Sender and announcement authenticity were not verified.');
  }
  const category = highRisk ? 'High Risk — Potential Scam'
    : warnings.length ? 'Suspicious — Proceed with Caution'
    : kind === 'url' && !official.has(host) ? 'Unable to Verify'
    : 'No Known Warning Detected';
  return {
    host, category, warnings, checks,
    explanation: warnings.length ? 'The assessment reflects the warning signs listed below.' : 'The available checks did not identify a warning sign. They cannot establish whether the content is genuine.',
    precautions: ['Open the provider’s official portal independently.', 'Keep passwords, payment information and one-time codes private.']
  };
}

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false, message: { error: 'Too many checks. Try again in a minute.' } }));
app.use(express.json({ limit: '32kb' }));
app.get(['/api/scam', '/'], (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ reputationEnabled: Boolean(process.env.GOOGLE_SAFE_BROWSING_API_KEY) });
});
app.post(['/api/scam', '/'], async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const { kind, value } = req.body ?? {};
  if (!['url', 'message'].includes(kind) || typeof value !== 'string' || !value.trim() || value.length > (kind === 'url' ? 2048 : 6000)) {
    return res.status(400).json({ error: 'Enter a URL of up to 2,048 characters or a message of up to 6,000 characters.' });
  }
  try {
    const report = analyze(kind, value);
    if (kind === 'url' && req.body.checkReputation === true) {
      const { status } = await lookupReputation(value.trim());
      if (status === 'matched') {
        report.category = 'High Risk — Potential Scam';
        report.warnings.push('Google Safe Browsing reported a possible threat for this site.');
        report.explanation = 'Review the warning signs and avoid entering personal information on the site.';
      }
      const check = {
        matched: 'Advisory provided by Google Safe Browsing.',
        clear: 'Google Safe Browsing reported no known threat for the site address. The full link was not sent.',
        skipped: 'External lookup was skipped because the link was private, contained extra URL data, or the service was disabled.',
        unavailable: 'Google Safe Browsing was temporarily unavailable.'
      }[status];
      report.checks.push(check);
    }
    return res.json(report);
  } catch {
    return res.status(400).json({ error: 'Enter a complete HTTP or HTTPS URL.' });
  }
});
app.use((error, req, res, next) => {
  const status = error.status === 413 ? 413 : 400;
  res.status(status).json({ error: status === 413 ? 'The submission is too large.' : 'Invalid request.' });
});
export default app;
