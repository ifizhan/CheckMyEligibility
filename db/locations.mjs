import { readFileSync } from 'node:fs';

let master;
function locationMaster() {
  master ??= JSON.parse(readFileSync(new URL('../datasets/lgd-locations.json', import.meta.url), 'utf8'));
  return master;
}

const normalizeLocation = value => String(value ?? '').trim().toLocaleLowerCase('en-IN').replace(/[.,()'-]/g, '').replace(/\s+/g, ' ');
export function validateLGDProfileLocation({ state, district, taluk }) {
  const data = locationMaster();
  const stateRow = data.states.find(([, name]) => normalizeLocation(name) === normalizeLocation(state));
  if (!stateRow) return { field: 'state', code: 'invalid_state' };
  const districtRow = data.districts.find(([, name, stateCode]) => stateCode === stateRow[0] && normalizeLocation(name) === normalizeLocation(district));
  if (!districtRow) return { field: 'district', code: 'invalid_district' };
  if (taluk && !data.subdistricts.some(([, name, districtCode]) => districtCode === districtRow[0] && normalizeLocation(name) === normalizeLocation(taluk))) {
    return { field: 'taluk', code: 'invalid_taluk' };
  }
  return null;
}

export async function setupLocations(sql) {
  const data = locationMaster();
  const date = new Date(data.version.replace(/^(..)(...)(....)$/, '$1 $2 $3 UTC')).toISOString().slice(0, 10);
  const rows = [
    ...data.states.map(([code, name, kannada]) => [`lgd:state:${code}`, 'state', name, kannada, null, code]),
    ...data.districts.map(([code, name, state]) => [`lgd:district:${code}`, 'district', name, null, `lgd:state:${state}`, code]),
    ...data.subdistricts.map(([code, name, district]) => [`lgd:subdistrict:${code}`, 'subdistrict', name, null, `lgd:district:${district}`, code])
  ];
  await sql`
    CREATE TABLE IF NOT EXISTS public.profile_master_locations (
      id text PRIMARY KEY,
      kind text NOT NULL CHECK (kind IN ('state', 'district', 'subdistrict')),
      name_en text NOT NULL,
      name_kn text,
      parent_id text REFERENCES public.profile_master_locations(id) ON DELETE RESTRICT,
      stable_code text,
      official_code text,
      source_url text NOT NULL CHECK (source_url LIKE 'https://%'),
      source_version text NOT NULL,
      verified_on date NOT NULL,
      active boolean NOT NULL DEFAULT true
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS profile_master_locations_parent_name ON public.profile_master_locations (parent_id, name_en)`;
  // LGD codes, rather than names, identify entries across directory revisions.
  await sql`ALTER TABLE public.profile_master_locations DROP CONSTRAINT IF EXISTS profile_master_locations_kind_parent_id_name_en_key`;
  await sql.transaction([
    sql`UPDATE public.profile_master_locations SET active = false WHERE id LIKE 'lgd:%'`,
    sql`
      INSERT INTO public.profile_master_locations
        (id, kind, name_en, name_kn, parent_id, official_code, source_url, source_version, verified_on, active)
      SELECT row->>0, row->>1, row->>2, row->>3, row->>4, row->>5,
        'https://lgdirectory.gov.in/', ${data.version}, ${date}::date, true
      FROM jsonb_array_elements(${JSON.stringify(rows)}::jsonb) AS row
      ON CONFLICT (id) DO UPDATE SET name_en = EXCLUDED.name_en, name_kn = EXCLUDED.name_kn,
        parent_id = EXCLUDED.parent_id, source_url = EXCLUDED.source_url,
        source_version = EXCLUDED.source_version, verified_on = EXCLUDED.verified_on, active = true
    `
  ]);
  console.log('Imported', data.states.length, 'states / UTs,', data.districts.length, 'districts and', data.subdistricts.length, 'subdistricts.');
}
