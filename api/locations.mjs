import express from 'express';
import { connectDatabase } from '../db/neon.mjs';

const app = express();
app.disable('x-powered-by');
app.get(['/api/locations', '/'], async (req, res) => {
  const parent = req.query.parent;
  if (parent !== undefined && (typeof parent !== 'string' || !/^lgd:(state|district):\d{1,8}$/.test(parent))) {
    return res.status(400).json({ error: 'invalid_parent' });
  }
  try {
    const locations = await connectDatabase()`
      SELECT id, name_en AS name, name_kn AS kannada
      FROM public.profile_master_locations
      WHERE id LIKE 'lgd:%' AND active AND parent_id IS NOT DISTINCT FROM ${parent ?? null}
      ORDER BY name_en, id
    `;
    if (parent === undefined && !locations.length) return res.status(503).json({ error: 'directory_unavailable' });
    res.set('Cache-Control', 'public, max-age=300');
    return res.json({ locations });
  } catch {
    return res.status(503).json({ error: 'directory_unavailable' });
  }
});

export default app;
