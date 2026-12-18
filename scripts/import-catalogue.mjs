import { readFile, writeFile } from 'node:fs/promises';
import { connectDatabase } from '../db/neon.mjs';

const directory = new URL('../datasets/', import.meta.url);
const readJson = async name => JSON.parse((await readFile(new URL(name, directory), 'utf8')).replace(/^\uFEFF/, ''));
const records = await readJson('master_opportunities.json');
const sources = await readJson('source_registry.json');
const hosts = new Set(sources.map(source => source.host));
const slugs = new Set();
const allowedDatasets = new Set([
  'private_scholarships_for_karnataka_students',
  'international_scholarships',
  'central_government_scholarships',
  'karnataka_government_scholarships',
  'farmer_schemes',
  'labour_welfare_schemes',
  'women_empowerment_welfare_schemes',
  'senior_citizen_schemes',
  'disability_support_schemes',
  'employment_skill_schemes',
  'housing_household_schemes',
  'food_nutrition_schemes',
  'healthcare_insurance_schemes',
  'livestock_animal_husbandry_schemes',
  'self_employment_entrepreneurship_schemes',
  'social_security_schemes'
]);

for (const item of records) {
  const source = new URL(item.source_url);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug) || slugs.has(item.slug) ||
      !hosts.has(source.hostname) || source.protocol !== 'https:' || source.username || source.password ||
      !allowedDatasets.has(item.dataset) || !['scholarship', 'scheme'].includes(item.kind) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(item.last_verified_on) ||
      new Date(item.last_verified_on).toISOString().slice(0, 10) !== item.last_verified_on ||
      !item.title?.trim() || !item.provider?.trim() || !item.summary?.trim() || !item.summary_kn?.trim() ||
      !Array.isArray(item.category_tags) || !item.category_tags.length || !item.category_tags.every(tag => /^[a-z-]+$/.test(tag)) ||
      item.karnataka_applicable !== true) throw new Error('Invalid or duplicate catalogue record: ' + item.slug);
  slugs.add(item.slug);
}
for (const dataset of new Set(records.map(item => item.dataset))) {
  const selected = records.filter(item => item.dataset === dataset);
  const columns = Object.keys(selected[0]);
  const cell = value => '"' + String(value ?? '').replaceAll('"', '""') + '"';
  await writeFile(new URL(dataset + '.csv', directory), [columns.join(','), ...selected.map(item =>
    columns.map(key => cell(Array.isArray(item[key]) ? item[key].join('|') : item[key])).join(','))].join('\r\n') + '\r\n');
}

if (process.argv.includes('--import')) {
  const sql = connectDatabase();
  await sql`
    ALTER TABLE public.opportunities
      ADD COLUMN IF NOT EXISTS summary_kn text,
      ADD COLUMN IF NOT EXISTS category_tags text[] NOT NULL DEFAULT '{}',
      ADD COLUMN IF NOT EXISTS source_metadata jsonb NOT NULL DEFAULT '{}'
  `;
  const inserted = await sql`
    INSERT INTO public.opportunities
      (slug, kind, title, provider, summary, summary_kn, source_url, last_verified_on, international, category_tags, deadline, source_metadata, published)
    SELECT slug, kind, title, provider, summary, summary_kn, source_url, last_verified_on, international, category_tags, deadline,
      jsonb_build_object('cycle', cycle, 'application_status', application_status, 'opens_on', opens_on,
        'application_type', application_type, 'rolling_confirmed', rolling_confirmed,
        'karnataka_applicable', karnataka_applicable, 'collection_method', 'manual-review'), true
    FROM jsonb_to_recordset(${JSON.stringify(records)}::jsonb) AS r(
      slug text, kind text, title text, provider text, summary text, summary_kn text,
      source_url text, last_verified_on date, international boolean, category_tags text[],
      deadline date, cycle text, application_status text, opens_on date, application_type text, rolling_confirmed boolean, karnataka_applicable boolean)
    ON CONFLICT (slug) DO UPDATE SET
      kind = EXCLUDED.kind,
      title = EXCLUDED.title,
      provider = EXCLUDED.provider,
      summary = EXCLUDED.summary,
      summary_kn = EXCLUDED.summary_kn,
      source_url = EXCLUDED.source_url,
      last_verified_on = EXCLUDED.last_verified_on,
      international = EXCLUDED.international,
      category_tags = EXCLUDED.category_tags,
      deadline = EXCLUDED.deadline,
      source_metadata = EXCLUDED.source_metadata,
      published = true
    WHERE opportunities.last_verified_on IS NULL
       OR EXCLUDED.last_verified_on >= opportunities.last_verified_on
    RETURNING slug
  `;
  console.log(JSON.stringify({ reviewed: records.length, insertedOrUpdated: inserted.length, unchanged: records.length - inserted.length }));
} else {
  console.log(JSON.stringify({ validated: records.length, sources: hosts.size }));
}
