import express from 'express';
import { connectDatabase } from '../db/neon.mjs';

const app = express();
app.disable('x-powered-by');
app.get(['/api/opportunities', '/'], async (req, res) => {
  res.set('Cache-Control', 'no-store');
  try {
    const sql = connectDatabase();
    const opportunities = await sql`
      SELECT slug, kind, title, provider, summary, source_url, international,
             last_verified_on::text, deadline::text
      FROM public.opportunities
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
