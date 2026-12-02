import { readFile } from 'node:fs/promises';
import { connectDatabase } from '../db/neon.mjs';

const file = new URL('../datasets/discovery_candidates.json', import.meta.url);
const candidates = JSON.parse((await readFile(file, 'utf8')).replace(/^\uFEFF/, ''));
const slugs = new Set();

for (const item of candidates) {
  const source = new URL(item.source_url);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug) || slugs.has(item.slug) ||
      !['scholarship', 'scheme'].includes(item.kind) || !item.title?.trim() ||
      !item.provider?.trim() || source.protocol !== 'https:' || source.username || source.password ||
      !Array.isArray(item.category_tags) || !item.category_tags.length ||
      !item.category_tags.every(tag => /^[a-z-]+$/.test(tag))) {
    throw new Error('Invalid or duplicate discovery candidate: ' + item.slug);
  }
  slugs.add(item.slug);
}

if (!process.argv.includes('--import')) {
  console.log(JSON.stringify({ validated: candidates.length }));
} else {
  const sql = connectDatabase();
  const result = await sql`
    INSERT INTO public.opportunities
      (slug, kind, title, provider, summary, source_url, published, international,
       category_tags, source_metadata)
    SELECT slug, kind, title, provider,
      'Pending official source and current-cycle verification. This record is not visible to students.',
      source_url, false, international, category_tags,
      jsonb_build_object(
        'verification_status', 'pending',
        'collection_method', 'specification-discovery-candidate',
        'candidate_added_on', ${new Date().toISOString().slice(0, 10)}::text
      )
    FROM jsonb_to_recordset(${JSON.stringify(candidates)}::jsonb) AS r(
      slug text, kind text, title text, provider text, source_url text,
      international boolean, category_tags text[])
    ON CONFLICT (slug) DO NOTHING
    RETURNING slug
  `;
  console.log(JSON.stringify({ reviewed: candidates.length, inserted: result.length,
    existing: candidates.length - result.length }));
}
