import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parse } from 'csv-parse/sync';

const version = process.argv[2] ?? '03Dec2026';
if (!/^\d{2}[A-Z][a-z]{2}\d{4}$/.test(version)) throw new Error('Use an LGD collection date such as 03Dec2026.');
const root = 'https://github.com/ramSeraph/opendata/releases/download/lgd-latest/';
const directory = mkdtempSync(join(tmpdir(), 'cme-lgd-'));
const sources = {};
async function download(kind) {
  const file = kind + '.' + version + '.csv';
  const url = root + file + '.7z';
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(kind + ' download returned ' + response.status);
  const bytes = Buffer.from(await response.arrayBuffer());
  const archive = join(directory, file + '.7z');
  writeFileSync(archive, bytes);
  try {
    const csv = execFileSync('tar', ['-xOf', archive, file], { maxBuffer: 10 * 1024 * 1024 });
    sources[kind] = { url, sha256: createHash('sha256').update(csv).digest('hex') };
    return parse(csv, { bom: true, trim: true, skip_empty_lines: true, columns: names =>
      names.map(name => name.toLowerCase().replace(/[^a-z0-9]/g, '')) });
  } finally { unlinkSync(archive); }
}

try {
  const states = (await download('states')).map(row => [
    row.statecode, row.statenameinenglish, /[\u0c80-\u0cff]/u.test(row.statenameinlocal ?? '') ? row.statenameinlocal : null
  ]);
  const districts = (await download('districts')).map(row => [row.districtcode, row.districtnameinenglish, row.statecode]);
  const subdistricts = (await download('subdistricts')).map(row => [row.subdistrictcode, row.subdistrictname, row.districtcode, row.statecode]);
  const stateIds = new Set(states.map(([code]) => code));
  const parents = new Map(districts.map(([code, , state]) => [code, state]));
  if (states.length !== 36 || districts.length < 750 || subdistricts.length < 6500 ||
      [states, districts, subdistricts].some(rows => new Set(rows.map(([code]) => code)).size !== rows.length ||
        rows.some(([code, name]) => !/^\d+$/.test(code ?? '') || !name)) ||
      districts.some(([, , state]) => !stateIds.has(state)) ||
      subdistricts.some(([, , district, state]) => !parents.has(district) || parents.get(district) !== state)) {
    throw new Error('LGD snapshot was incomplete or contained invalid relationships.');
  }
  const format = rows => rows.map(row => JSON.stringify(row)).join(',\n');
  writeFileSync(new URL('../datasets/lgd-locations.json', import.meta.url), `{"version":${JSON.stringify(version)},"sources":${JSON.stringify(sources)},"states":[\n${format(states)}\n],"districts":[\n${format(districts)}\n],"subdistricts":[\n${format(subdistricts)}\n]}\n`);
  console.log(states.length, 'states / UTs,', districts.length, 'districts,', subdistricts.length, 'subdistricts');
} finally { rmdirSync(directory); }
