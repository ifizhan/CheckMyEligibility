import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { assess, normalizedUrl } from '../integrations/scam-assessment.mjs';
import { lookupReputation } from '../integrations/url-reputation.mjs';

export const analyze = (kind, value, reputation, language) => assess(kind, value.trim(), reputation, language);

const paths = ['/api/scam', '/'];
const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '32kb' }));
const limit = rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false,
  message: { error: 'Too many checks. Try again in a minute.', errorCode: 'try_later' } });
app.get(paths, (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ reputationEnabled: Boolean(process.env.GOOGLE_SAFE_BROWSING_API_KEY) });
});
app.post(paths, limit, async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const { kind, value, language } = req.body ?? {};
  const kn = language === 'kn';
  if (!['url', 'message'].includes(kind) || typeof value !== 'string' || !value.trim() || value.length > (kind === 'url' ? 2048 : 6000)) {
    return res.status(400).json({ error: kn ? 'ಲಿಂಕ್ ಅಥವಾ ಸಂದೇಶವನ್ನು ಪರಿಶೀಲಿಸಿ.' : 'Enter a URL of up to 2,048 characters or a message of up to 6,000 characters.' });
  }
  let reputation = 'unchecked';
  try {
    if (kind === 'url') {
      const url = normalizedUrl(value.trim());
      // Only the established reputation service is contacted. It receives a site address
      // under explicit opt-in, never credentials, paths, query values or redirect targets.
      if (req.body.checkReputation === true) reputation = (await lookupReputation(url.href)).status;
    }
    return res.json(analyze(kind, value, reputation, language));
  } catch {
    return res.status(400).json({ error: kn ? 'ಪೂರ್ಣ HTTP ಅಥವಾ HTTPS ಲಿಂಕ್ ನಮೂದಿಸಿ.' : 'Enter a complete HTTP or HTTPS URL.' });
  }
});
app.use((error, req, res, next) => {
  const status = error.status === 413 ? 413 : 400;
  res.status(status).json({ error: status === 413 ? 'The submission is too large.' : 'Invalid request.' });
});
export default app;
