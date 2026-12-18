import express from 'express';
import { readProfile } from './account.mjs';
import { connectDatabase } from '../db/neon.mjs';
import { matchOpportunities } from '../src/personalized-eligibility.js';
import { accountHasAccess } from '../account-access.mjs';
import { validateProfilePayload } from '../src/profile-fields.js';
import { validateLGDProfileLocation } from '../db/locations.mjs';

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '4kb' }));
app.post(['/api/eligibility', '/'], async (req, res) => {
  res.set('Cache-Control', 'no-store');
  const account = await readProfile(req);
  if (!accountHasAccess(account)) return res.status(401).json({ error: 'sign_in_required' });
  const profileErrors = validateProfilePayload(account);
  if (account.details?.profileReviewRequired === 'yes') profileErrors.push({ field: 'review' });
  const geographyError = validateLGDProfileLocation({ state: account.state, district: account.district, taluk: account.details?.taluk });
  if (geographyError) profileErrors.push(geographyError);
  if (profileErrors.length) return res.status(409).json({ error: 'profile_incomplete', fields: profileErrors.map(item => item.field) });
  const mode = req.body?.mode;
  const answers = req.body?.answers ?? {};
  if (!['all', 'scholarship', 'scheme'].includes(mode) || !answers || typeof answers !== 'object' || Array.isArray(answers) ||
      Object.keys(answers).length > 20 || Object.values(answers).some(value => !['yes', 'no'].includes(value))) {
    return res.status(400).json({ error: 'invalid_request' });
  }
  try {
    const records = await connectDatabase()`
      SELECT slug, kind, title, provider, summary, summary_kn, source_url, last_verified_on::text,
        deadline::text, international, category_tags, source_metadata->>'cycle' AS cycle,
        source_metadata->>'application_status' AS application_status, source_metadata->>'opens_on' AS opens_on,
        source_metadata->>'application_type' AS application_type, source_metadata->>'rolling_confirmed' AS rolling_confirmed
      FROM public.opportunities
      WHERE published AND last_verified_on <= CURRENT_DATE
      ORDER BY title
    `;
    res.json(matchOpportunities(account, records, { mode, answers }));
  } catch {
    res.status(503).json({ error: 'unavailable' });
  }
});

export default app;
