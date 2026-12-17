import { isIP } from 'node:net';
import { parse } from 'tldts';
import model from '../ml/model.json' with { type: 'json' };
import { phishingScore, urlFeatures } from '../ml/url-features.mjs';

const official = new Set([
  'scholarships.gov.in', 'ssp.postmatric.karnataka.gov.in', 'ssp.karnataka.gov.in',
  'sevasindhu.karnataka.gov.in', 'pmkisan.gov.in', 'www.pmkisan.gov.in', 'education.gov.in', 'www.education.gov.in'
]);
const messages = {
  official: ['Verified Official Source', 'ಪರಿಶೀಲಿಸಿದ ಅಧಿಕೃತ ಮೂಲ'],
  clear: ['No Known Threats Detected', 'ತಿಳಿದಿರುವ ಬೆದರಿಕೆ ಕಂಡುಬಂದಿಲ್ಲ'],
  suspicious: ['Suspicious Website', 'ಅನುಮಾನಾಸ್ಪದ ವೆಬ್‌ಸೈಟ್'],
  dangerous: ['Dangerous or Known Malicious Website', 'ಅಪಾಯಕಾರಿ ಅಥವಾ ದುರುದ್ದೇಶಪೂರಿತ ವೆಬ್‌ಸೈಟ್'],
  unknown: ['Unable to Verify', 'ಪರಿಶೀಲಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ'],
  messageRisk: ['Dangerous Request in Message', 'ಸಂದೇಶದಲ್ಲಿ ಅಪಾಯಕಾರಿ ವಿನಂತಿ'],
  messageSuspicious: ['Suspicious Message', 'ಅನುಮಾನಾಸ್ಪದ ಸಂದೇಶ']
};
const explanations = {
  official: ['The exact hostname matches a listed official provider. Its content and certificate were not inspected.',
    'ಹೋಸ್ಟ್ ಹೆಸರು ಅಧಿಕೃತ ಮೂಲದ ಪಟ್ಟಿಗೆ ನಿಖರವಾಗಿ ಹೊಂದುತ್ತದೆ. ಪುಟದ ವಿಷಯ ಅಥವಾ ಪ್ರಮಾಣಪತ್ರವನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ.'],
  clear: ['The available checks found no known threat at the site address. That does not guarantee this link is safe.',
    'ಲಭ್ಯ ಪರಿಶೀಲನೆಯಲ್ಲಿ ವಿಳಾಸಕ್ಕೆ ತಿಳಿದಿರುವ ಬೆದರಿಕೆ ಕಂಡುಬಂದಿಲ್ಲ. ಈ ಲಿಂಕ್ ಸುರಕ್ಷಿತ ಎಂಬ ಖಾತರಿ ಇಲ್ಲ.'],
  suspicious: ['Review the specific warning signs below before opening the site or sharing information.',
    'ತಾಣ ತೆರೆಯುವ ಅಥವಾ ಮಾಹಿತಿ ಹಂಚುವ ಮೊದಲು ಕೆಳಗಿನ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.'],
  dangerous: ['Do not open the link or provide personal information, documents, passwords or payments.',
    'ಲಿಂಕ್ ತೆರೆಯಬೇಡಿ. ವೈಯಕ್ತಿಕ ಮಾಹಿತಿ, ದಾಖಲೆಗಳು, ಗುಪ್ತಪದ ಅಥವಾ ಹಣ ನೀಡಬೇಡಿ.'],
  unknown: ['There is not enough evidence to verify the link or announcement. Confirm it directly with the provider.',
    'ಲಿಂಕ್ ಅಥವಾ ಪ್ರಕಟಣೆಯನ್ನು ಪರಿಶೀಲಿಸಲು ಸಾಕಷ್ಟು ಮಾಹಿತಿ ಇಲ್ಲ. ಒದಗಿಸುವವರನ್ನು ನೇರವಾಗಿ ಸಂಪರ್ಕಿಸಿ.']
};
const messageRules = [
  [/\b(?:share|send|enter|provide|tell)\b.{0,55}\b(?:otp|one.time password)\b|ಒಟಿಪಿ.{0,30}(?:ಕಳುಹಿಸಿ|ನೀಡಿ)/iu, ['The message asks for a one-time password.', 'ಸಂದೇಶ ಒಟಿಪಿ ಕೇಳುತ್ತದೆ.'], true],
  [/\b(?:share|send|enter|provide)\b.{0,55}\b(?:bank password|card pin|cvv|banking credentials)\b/iu, ['The message asks for banking credentials.', 'ಸಂದೇಶ ಬ್ಯಾಂಕ್ ಗುಪ್ತ ಮಾಹಿತಿಯನ್ನು ಕೇಳುತ್ತದೆ.'], true],
  [/\b(?:registration fee|processing fee|advance payment|refundable deposit)\b|ನೋಂದಣಿ ಶುಲ್ಕ|ಮುಂಗಡ ಹಣ/iu, ['Verify any fee or deposit with the provider directly.', 'ಶುಲ್ಕ ಅಥವಾ ಠೇವಣಿಯನ್ನು ಒದಗಿಸುವವರಿಂದ ನೇರವಾಗಿ ಪರಿಶೀಲಿಸಿ.']],
  [/\b(?:guaranteed scholarship|guaranteed selection|100% guaranteed)\b/iu, ['The message promises a guaranteed award.', 'ಸಂದೇಶ ಖಚಿತ ಬಹುಮಾನದ ಭರವಸೆ ನೀಡುತ್ತದೆ.']],
  [/\b(?:act now|claim now|limited time|last chance|apply immediately)\b|ತಕ್ಷಣ ಅರ್ಜಿ/iu, ['The message pressures you to act quickly.', 'ಸಂದೇಶ ತಕ್ಷಣ ಕ್ರಮ ಕೈಗೊಳ್ಳಲು ಒತ್ತಡ ಹೇರುತ್ತದೆ.']]
];

export function normalizedUrl(input) {
  if (!/^https?:\/\//i.test(input) || /[\s\\\p{Cc}\p{Cf}]/u.test(input)) throw new Error('bad_url');
  const url = new URL(input);
  url.hostname = url.hostname.toLowerCase().replace(/\.$/, '');
  return url;
}

function oneEditApart(first, second) {
  if (Math.abs(first.length - second.length) > 1) return false;
  if (first.length !== second.length) {
    const [short, long] = first.length < second.length ? [first, second] : [second, first];
    const index = [...short].findIndex((letter, i) => letter !== long[i]);
    return index < 0 || short.slice(index) === long.slice(index + 1);
  }
  const differences = [...first].flatMap((letter, i) => letter === second[i] ? [] : [i]);
  return differences.length < 2 || differences.length === 2 && differences[1] === differences[0] + 1 &&
    first[differences[0]] === second[differences[1]] && first[differences[1]] === second[differences[0]];
}

function lookalike(host, registrable) {
  if ([...official].some(name => host.includes(name + '.'))) return true;
  if (/scholarships?[.-]gov|nsp[.-]gov|ssp[.-]postmatric|pm[.-]?kisan|seva[.-]?sindhu/iu.test(host)) return true;
  const label = registrable?.split('.')[0]?.replace(/-/g, '');
  return Boolean(label && ['scholarships', 'pmkisan', 'sevasindhu'].some(term => oneEditApart(term, label)));
}

export function assess(kind, input, reputation = 'unchecked', language = 'en') {
  const pick = pair => pair[language === 'kn' ? 1 : 0];
  const warnings = [];
  const checks = [];
  let host = null;
  let status = 'unknown';
  if (kind === 'url') {
    const url = normalizedUrl(input);
    host = url.hostname;
    const domain = parse(host, { allowPrivateDomains: true });
    const trustedHost = official.has(host);
    const warn = (on, en, kn) => { if (on) warnings.push(pick([en, kn])); };
    checks.push(pick(url.protocol === 'https:'
      ? ['The link uses HTTPS. The certificate was not inspected.', 'ಲಿಂಕ್ HTTPS ಬಳಸುತ್ತದೆ. ಪ್ರಮಾಣಪತ್ರವನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ.']
      : ['The link uses unencrypted HTTP.', 'ಲಿಂಕ್ ಎನ್‌ಕ್ರಿಪ್ಟ್ ಮಾಡದ HTTP ಬಳಸುತ್ತದೆ.']));
    checks.push(pick(['The URL text was checked. No destination or redirect was opened.', 'ಲಿಂಕ್ ಪಠ್ಯವನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ವಿಳಾಸ ಅಥವಾ ಮರುನಿರ್ದೇಶನ ತೆರೆಯಲಾಗಿಲ್ಲ.']));
    checks.push(pick(trustedHost
      ? ['The exact hostname is on the official source list.', 'ನಿಖರ ಹೋಸ್ಟ್ ಹೆಸರು ಅಧಿಕೃತ ಮೂಲಪಟ್ಟಿಯಲ್ಲಿದೆ.']
      : ['The hostname is outside our official source list.', 'ಹೋಸ್ಟ್ ಹೆಸರು ನಮ್ಮ ಅಧಿಕೃತ ಮೂಲಪಟ್ಟಿಯಲ್ಲಿ ಇಲ್ಲ.']));
    const credentialed = Boolean(url.username || url.password);
    warn(credentialed, 'The URL embeds credentials and can disguise the destination.', 'ಲಿಂಕ್‌ನಲ್ಲಿ ಗುಪ್ತ ಮಾಹಿತಿ ಇದೆ ಮತ್ತು ನಿಜವಾದ ವಿಳಾಸವನ್ನು ಮರೆಮಾಡಬಹುದು.');
    warn(url.protocol === 'http:', 'The connection starts without HTTPS.', 'ಸಂಪರ್ಕವು HTTPS ಇಲ್ಲದೆ ಪ್ರಾರಂಭವಾಗುತ್ತದೆ.');
    warn(Boolean(url.port), 'The link uses an unusual port.', 'ಲಿಂಕ್ ಅಸಾಮಾನ್ಯ ಪೋರ್ಟ್ ಬಳಸುತ್ತದೆ.');
    warn(isIP(host.replace(/^\[|\]$/g, '')) || !domain.isIcann, 'The destination is an IP address or lacks a recognized public domain.', 'ವಿಳಾಸ IP ಆಗಿದೆ ಅಥವಾ ಮಾನ್ಯ ಸಾರ್ವಜನಿಕ ಡೊಮೇನ್ ಇಲ್ಲ.');
    warn(host.split('.').some(label => label.startsWith('xn--')), 'The hostname uses encoded letters. Check for lookalikes.', 'ಹೋಸ್ಟ್ ಹೆಸರು ಎನ್‌ಕೋಡ್ ಅಕ್ಷರಗಳನ್ನು ಬಳಸುತ್ತದೆ. ಹೋಲುವ ಅಕ್ಷರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.');
    warn(!trustedHost && lookalike(host, domain.domain), 'The hostname resembles a listed official name.', 'ಹೋಸ್ಟ್ ಹೆಸರು ಅಧಿಕೃತ ಹೆಸರನ್ನು ಹೋಲುತ್ತದೆ.');
    const externalTarget = [...url.searchParams.values()].some(part => {
      let value = part.trim();
      try { value = decodeURIComponent(value); } catch { /* Use the parsed parameter. */ }
      const nested = URL.parse(value, url);
      return /^(?:https?:)?\/\//i.test(value) && nested?.origin !== url.origin;
    });
    warn(externalTarget, 'The link includes a different destination. Redirects were not followed.', 'ಲಿಂಕ್‌ನಲ್ಲಿ ಬೇರೆ ವಿಳಾಸವಿದೆ. ಮರುನಿರ್ದೇಶನಗಳನ್ನು ಅನುಸರಿಸಲಾಗಿಲ್ಲ.');
    warn(!trustedHost && /(?:scholarship|stipend|yojana|benefit)/i.test(host + url.pathname) &&
      /(?:pay[-_/]?fee|refund|upi[-_/]?pay|processing[-_/]?fee)/i.test(url.pathname),
    'A scholarship-related path appears to request payment. Verify the request independently.', 'ವಿದ್ಯಾರ್ಥಿವೇತನಕ್ಕೆ ಸಂಬಂಧಿಸಿದ ಲಿಂಕ್ ಹಣ ಕೇಳುವಂತೆ ಕಾಣುತ್ತದೆ. ಸ್ವತಂತ್ರವಾಗಿ ಪರಿಶೀಲಿಸಿ.');
    if (!trustedHost) {
      warn(phishingScore(urlFeatures(url), model.weights) >= model.threshold,
        'The URL structure resembles phishing examples in the training data.',
        'ಲಿಂಕ್ ರಚನೆ ಮಾದರಿಯ ತರಬೇತಿ ದತ್ತಾಂಶದಲ್ಲಿನ ವಂಚನೆ ಉದಾಹರಣೆಗಳನ್ನು ಹೋಲುತ್ತದೆ.');
    }
    const reputationCheck = {
      matched: ['Google Safe Browsing reported a known threat for this site address.', 'Google Safe Browsing ಈ ವಿಳಾಸಕ್ಕೆ ತಿಳಿದಿರುವ ಬೆದರಿಕೆಯನ್ನು ವರದಿ ಮಾಡಿದೆ.'],
      clear: ['Google Safe Browsing returned no known threat for the site address only.', 'Google Safe Browsing ತಾಣದ ವಿಳಾಸಕ್ಕೆ ಮಾತ್ರ ತಿಳಿದ ಬೆದರಿಕೆ ಇಲ್ಲವೆಂದು ತಿಳಿಸಿದೆ.'],
      skipped: ['The external check was skipped. Only a public site address without extra URL data can be sent.', 'ಬಾಹ್ಯ ಪರಿಶೀಲನೆ ಮಾಡಲಾಗಲಿಲ್ಲ. ಹೆಚ್ಚುವರಿ ಮಾಹಿತಿ ಇಲ್ಲದ ಸಾರ್ವಜನಿಕ ವಿಳಾಸವನ್ನು ಮಾತ್ರ ಕಳುಹಿಸಬಹುದು.'],
      unavailable: ['Google Safe Browsing is unavailable.', 'Google Safe Browsing ಲಭ್ಯವಿಲ್ಲ.']
    }[reputation];
    if (reputationCheck) checks.push(pick(reputationCheck));
    if (reputation === 'matched') warnings.push(pick(reputationCheck));
    if (credentialed || reputation === 'matched') status = 'dangerous';
    else if (warnings.length) status = 'suspicious';
    else if (reputation === 'unavailable') status = 'unknown';
    else if (trustedHost) status = 'official';
    else if (reputation === 'clear') status = 'clear';
  } else {
    let severe = false;
    for (const [pattern, warning, strong] of messageRules) {
      if (!pattern.test(input)) continue;
      warnings.push(pick(warning));
      severe ||= Boolean(strong);
    }
    if (warnings.length) status = severe ? 'dangerous' : 'suspicious';
    checks.push(pick(['The wording was checked. The sender and claims were not verified.', 'ಸಂದೇಶದ ಪದಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ. ಕಳುಹಿಸಿದವರನ್ನು ಅಥವಾ ಹೇಳಿಕೆಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ.']));
  }
  const category = kind === 'message' && status === 'dangerous' ? messages.messageRisk
    : kind === 'message' && status === 'suspicious' ? messages.messageSuspicious : messages[status];
  return { host, status, category: pick(category), warnings, checks, explanation: pick(explanations[status]),
    precautions: [
      pick(['Open the provider’s official portal independently.', 'ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಅನ್ನು ಸ್ವತಂತ್ರವಾಗಿ ತೆರೆಯಿರಿ.']),
      pick(['Keep passwords, payment information and one-time codes private.', 'ಗುಪ್ತಪದ, ಪಾವತಿ ಮಾಹಿತಿ ಮತ್ತು ಒಟಿಪಿಯನ್ನು ಹಂಚಬೇಡಿ.'])
    ] };
}
