import express from 'express';
import { connectDatabase } from '../db/neon.mjs';

const app = express();
app.disable('x-powered-by');
app.get(['/api/opportunities', '/'], async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const sql = connectDatabase();
    const opportunities = await sql`
      SELECT slug, kind, title, provider, summary, source_url, international, summary_kn, category_tags,
             source_metadata->>'cycle' AS cycle, source_metadata->>'application_status' AS application_status,
             last_verified_on::text, deadline::text,
             COALESCE((
               SELECT jsonb_agg(to_jsonb(history) ORDER BY history.id DESC)
               FROM (
                 SELECT id, previous_deadline::text, current_deadline::text, recorded_at
                 FROM public.opportunity_deadline_history WHERE slug = o.slug ORDER BY id DESC LIMIT 10
               ) history
             ), '[]'::jsonb) AS deadline_history
      FROM public.opportunities o
      WHERE published AND last_verified_on <= CURRENT_DATE
      ORDER BY last_verified_on DESC, slug
      LIMIT 100
    `;
    res.json({ opportunities });
  } catch {
    res.status(503).json({ error: 'The opportunity catalog is temporarily unavailable.' });
  }
});
export default app;
