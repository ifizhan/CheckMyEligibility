import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { DOMMatrix, ImageData, Path2D } from '@napi-rs/canvas';
import lgd from '../datasets/lgd-locations.json' with { type: 'json' };
import { localCalendarDate } from '../src/profile-fields.js';

const directory = process.argv[2];
if (!directory) throw new Error('Pass the folder containing the downloaded official source files.');
const sources = {
  'vtu-bengaluru': ['VTU Bengaluru affiliated colleges', 'https://vtu.ac.in/bengaluru-affiliated-colleges/'],
  'vtu-belagavi': ['VTU Belagavi affiliated colleges', 'https://vtu.ac.in/en/belagavi-affiliated-colleges/'],
  'vtu-mysuru': ['VTU Mysuru affiliated colleges', 'https://vtu.ac.in/en/mysuru-affiliated-colleges/'],
  'vtu-kalaburagi': ['VTU Kalaburagi affiliated colleges', 'https://vtu.ac.in/kalburagi-affilated-colleges/'],
  ugc: ['UGC listed colleges', 'https://www.ugc.gov.in/colleges'],
  'ugc-private': ['UGC private-university reports directory', 'https://www.ugc.gov.in/universitydetails/pu_reports_list'],
  'nursing-bsc': ['KSNC BSc Nursing list, 2026–27', 'https://www.ksnc.karnataka.gov.in/userfiles/file/BSC%20Recognised%20List_FINY37.pdf'],
  'nursing-gnm': ['KSNC GNM list, 2026–27', 'https://www.ksnc.karnataka.gov.in/userfiles/file/GNM%20Recognised%20List_FINY37.pdf'],
  'nursing-msc': ['KSNC MSc Nursing list, 2026–27', 'https://www.ksnc.karnataka.gov.in/userfiles/file/MSC%20Recognised%20List_FINY37.pdf'],
  'nursing-pbsc': ['KSNC Post Basic BSc Nursing list, 2026–27', 'https://www.ksnc.karnataka.gov.in/userfiles/file/PBBSC%20Recognised%20List_FINY37.pdf'],
  dental: ['National Dental Commission BDS directory', 'https://dciindia.gov.in/CollegeSearch.aspx?ColName=&CourseId=1&SplId=0&StateId=20'],
  medical: ['National Medical Commission MBBS directory', 'https://nmc.org.in/information-desk-college-and-course-search'],
  pharmacy: ['PCI historical B.Pharm list', 'https://www.pci.nic.in/approved_degree_institutes_us__12.html']
};
const canonical = value => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const clean = value => value.replace(/<[^>]*>/g, ' ').replace(/&(#x[\da-f]+|#\d+|amp|quot|apos|nbsp|ndash|rsquo);/gi, (entity, key) => {
  if (key.startsWith('#')) return String.fromCodePoint(key[1].toLowerCase() === 'x' ? parseInt(key.slice(2), 16) : Number(key.slice(1)));
  return { amp: '&', quot: '"', apos: "'", nbsp: ' ', ndash: '–', rsquo: '’' }[key.toLowerCase()] || entity;
}).replace(/[\u0000-\u001f\u007f\s]+/g, ' ').trim();

const districtKeys = new Map(lgd.districts.filter(([, , state]) => state === '29').map(([, name]) => [canonical(name), name]));
const aliases = {
  bangalore: 'Bengaluru Urban', bengaluru: 'Bengaluru Urban', 'bangalore urban': 'Bengaluru Urban', 'bangalore rural': 'Bengaluru Rural',
  ramanagara: 'Bengaluru South', ramanagaram: 'Bengaluru South', mysore: 'Mysuru', mangalore: 'Dakshina Kannada',
  mangaluru: 'Dakshina Kannada', belgaum: 'Belagavi', belgavi: 'Belagavi', bagalkot: 'Bagalkote', bellary: 'Ballari',
  gulbarga: 'Kalaburagi', bijapur: 'Vijayapura', tumkur: 'Tumakuru', shimoga: 'Shivamogga',
  chamrajnagar: 'Chamarajanagar', 'chamaraja nagar': 'Chamarajanagar', chamarajanagara: 'Chamarajanagar',
  hubli: 'Dharwad', hubballi: 'Dharwad',
  kolar: 'Kolar', kalabrugi: 'Kalaburagi', 'd k': 'Dakshina Kannada', 'u k': 'Uttara Kannada',
  davangere: 'Davanagere', coorg: 'Kodagu', virajpat: 'Kodagu'
};
for (const [label, district] of Object.entries(aliases)) districtKeys.set(label, district);
const locationKeys = [...districtKeys].filter(([key]) => key.length > 3).sort(([a], [b]) => b.length - a.length);

function district(text, address = '') {
  const normalized = ' ' + canonical(address) + ' ';
  return districtKeys.get(canonical(text)) ?? locationKeys.find(([key]) => normalized.includes(' ' + key + ' '))?.[1] ?? '';
}
function institutionTaluk(address, districtName) {
  const code = lgd.districts.find(([, name, state]) => name === districtName && state === '29')?.[0];
  if (!code) return '';
  const addressKey = ' ' + canonical(address) + ' ';
  return lgd.subdistricts.find(([, name, parent]) => parent === code &&
    (addressKey.includes(' ' + canonical(name) + ' taluk ') || addressKey.includes(' ' + canonical(name) + ' tq ')))?.[1] ?? '';
}
const rows = new Map();
function add(key, name, place, address, course, type = 'College') {
  if (!name || name.length > 160) return;
  const region = district(place, address);
  const taluk = institutionTaluk(address, region);
  const id = createHash('sha256').update([key, canonical(name), region].join('|')).digest('hex').slice(0, 20);
  rows.set(id, [id, name, region, taluk, course, type, key]);
}
function* tables(html, transform = clean) {
  for (const row of html.matchAll(/<tr(?:\s[^>]+)?>[\s\S]*?<\/tr>/gi)) {
    yield [...row[0].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(([, value], index) => transform(value, index));
  }
}
const textFile = filename => readFile(join(directory, filename), 'utf8');

for (const key of ['vtu-bengaluru', 'vtu-belagavi', 'vtu-mysuru', 'vtu-kalaburagi']) {
  for (const [number, name, place, phoneCode] of tables(await textFile(key + '.html'))) {
    if (!/^\d+$/.test(number) || !place || !/^\d[\d ]{1,6}$/.test(phoneCode) || !district(place)) continue;
    add(key, name, place, name, /architecture/i.test(name) ? 'architecture' : 'engineering');
  }
}
const universityCells = (value, index) => index === 2 ? value.split(/<br\s*\/?>/gi).map(clean).filter(Boolean) : clean(value);
for (const [number, state, label] of tables(await textFile('ugc-private.html'), universityCells)) {
  if (!/^\d+$/.test(number) || state !== 'Karnataka' || !label?.[0]) continue;
  add('ugc-private', label[0], '', label.join(' '), 'general', 'University');
}
for (const [number, name, university, address, place, state] of tables(await textFile('karnataka-ugc.html'))) {
  if (!/^\d+$/.test(number) || state !== 'Karnataka') continue;
  const courses = [
    [/polytechnic/i, 'polytechnic'], [/\bengineering\b|institute of technology/i, 'engineering'],
    [/\bnursing\b/i, 'nursing'], [/\b(medical|ayurved|homeopath)/i, 'medicine'],
    [/\bdental\b/i, 'dentistry'], [/\b(agricultur|horticultur|veterinar)/i, 'agriculture'],
    [/\bpharmacy\b|\bpharmaceutical/i, 'pharmacy'], [/\blaw\b/i, 'law'],
    [/\bmanagement\b|business administration/i, 'management'], [/\barts\b/i, 'arts'],
    [/\bscience\b/i, 'science'], [/\bcommerce\b/i, 'commerce']
  ].filter(([pattern]) => pattern.test(name)).map(([, value]) => value);
  const type = courses.includes('polytechnic') ? 'Polytechnic' : 'College';
  add('ugc', name, place, address, courses.join(',') || 'general', type);
}
for (const [number, id, state, entry, course] of tables(await textFile('pharmacy.html'))) {
  if (!/^\d+$/.test(number) || !/^\d+$/.test(id) || state !== 'KARNATAKA' || !/\bB\.\s*Pharm/i.test(course)) continue;
  // PCI combines college name and address. Keep the published label rather than guess where the name ends.
  add('pharmacy', entry, '', entry, 'pharmacy');
}
for (const [number, name, state, firstYear, management, course] of tables(await textFile('dental.html'))) {
  if (!/^\d+$/.test(number) || state !== 'Karnataka' || course !== 'BDS') continue;
  add('dental', name, '', name, 'dentistry');
}
const medical = JSON.parse(await textFile('nmc-karnataka.json'));
if (!medical.success || medical.pagination.last_page !== 1 || medical.pagination.total !== medical.data.length) {
  throw new Error('Download the complete National Medical Commission MBBS response for Karnataka.');
}
for (const { college_name, state_name, course_name, status, approved_seat } of medical.data) {
  if (state_name !== 'Karnataka' || course_name !== 'M.B.B.S.' || status !== 1 || approved_seat < 1) continue;
  add('medical', college_name, '', college_name, 'medicine');
}

Object.assign(globalThis, { DOMMatrix, ImageData, Path2D });
const { getDocument, VerbosityLevel } = await import('pdfjs-dist/legacy/build/pdf.mjs');
for (const [key, minSerial, nameX] of [
  ['nursing-bsc', 57, 104], ['nursing-gnm', 84, 139], ['nursing-msc', 45, 88], ['nursing-pbsc', 59, 106]
]) {
  const data = new Uint8Array(await readFile(join(directory, key + '.pdf')));
  const task = getDocument({ data, verbosity: VerbosityLevel.ERRORS, useSystemFonts: true });
  try {
    const document = await task.promise;
    for (let i = 1; i <= document.numPages; i++) {
      const page = await document.getPage(i);
      const content = await page.getTextContent();
      const lines = content.items.filter(item => item.str?.trim()).map(item => ({
        x: item.transform[4], y: item.transform[5], text: clean(item.str)
      }));
      const markers = lines.filter(({ x, y, text }) => x >= minSerial && x < nameX - 6 && y > 100 && /^\d{1,4}$/.test(text))
        .sort((a, b) => b.y - a.y);
      for (const [index, marker] of markers.entries()) {
        const next = markers[index + 1]?.y || 94;
        const column = lines.filter(({ x, y }) => x >= nameX - 6 && x < 493 && y <= marker.y + 3 && y > next + 3);
        const name = column.filter(({ y }) => Math.abs(y - marker.y) <= 3).map(item => item.text).join(' ');
        if (!/[a-z]{3}/i.test(name)) continue;
        const address = column.map(item => item.text).join(' ');
        add(key, name.replace(/[,;]+$/, ''), '', address, 'nursing,' + key);
      }
      page.cleanup();
    }
  } finally {
    await task.destroy();
  }
}

const entries = [...rows.values()].sort((first, second) => first[1].localeCompare(second[1], 'en-IN'));
const count = Object.fromEntries(Object.keys(sources).map(key => [key, entries.filter(row => row[6] === key).length]));
if (Object.values(count).some(value => value === 0)) throw new Error('Missing institution source rows: ' + JSON.stringify(count));
await writeFile(new URL('../datasets/karnataka-institutions.json', import.meta.url),
  JSON.stringify({ retrievedOn: process.argv[3] ?? localCalendarDate(), sources }).slice(0, -1)
    + ',"entries":[\n' + entries.map(row => JSON.stringify(row)).join(',\n') + '\n]}\n');
console.log(count);
