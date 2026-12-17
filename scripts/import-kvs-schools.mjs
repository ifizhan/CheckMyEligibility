import { readFile, writeFile } from 'node:fs/promises';
import lgd from '../datasets/lgd-locations.json' with { type: 'json' };
import { localCalendarDate } from '../src/profile-fields.js';

const source = 'https://robangalore.kvs.gov.in/en/sector-wise-kvs/';
const file = process.argv[2];
const html = file ? await readFile(file, 'utf8') : await fetch(source, { signal: AbortSignal.timeout(20_000) }).then(response => {
  if (!response.ok) throw new Error('KVS directory returned ' + response.status);
  return response.text();
});
const districts = lgd.districts.filter(([, , state]) => state === '29').map(([, name]) => name);
const regionAliases = [
  [/\b(ben[gn]aluru|bangalore|hebbal|yeshwantpur)\b/i, 'Bengaluru Urban'],
  [/\b(mangaluru|mangalore|panambur)\b/i, 'Dakshina Kannada'],
  [/\b(bagalkot)\b/i, 'Bagalkote'], [/\b(davangere)\b/i, 'Davanagere'],
  [/\b(channapatna)\b/i, 'Bengaluru South'], [/\b(shinal athani|sadalaga|chikkodi)\b/i, 'Belagavi'],
  [/\b(eralagi|elaragi)\b/i, 'Kalaburagi'], [/\b(mudnal)\b/i, 'Yadgir']
];
const entries = [];
for (const row of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
  const cells = [...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(match =>
    match[1].replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&#039;|&apos;/g, "'").replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim());
  const [name, , openingYear] = cells;
  if (!/^kendriya vidyalaya\b/i.test(name ?? '') || !/^\d{4}$/.test(openingYear ?? '')) continue;
  const district = districts.find(item => new RegExp('\\b' + item + '\\b', 'i').test(name)) ??
    regionAliases.find(([test]) => test.test(name))?.[1] ?? '';
  const id = 'kvs-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
  if (!entries.some(([key]) => key === id)) entries.push([id, name, district, '', 'school', 'School', 'kvs-bengaluru', 'cbse']);
}
if (entries.length < 30) throw new Error('Unexpected KVS source structure or incomplete regional table.');
const path = new URL('../datasets/karnataka-schools.json', import.meta.url);
await writeFile(path, JSON.stringify({ retrievedOn: localCalendarDate(), sources: { 'kvs-bengaluru': ['KVS Bengaluru region directory', source] } }).slice(0, -1) +
  ',"entries":[\n' + entries.map(row => JSON.stringify(row)).join(',\n') + '\n]}\n');
console.log('Imported ' + entries.length + ' KVS school listings.');
