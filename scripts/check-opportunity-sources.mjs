import { readFile } from 'node:fs/promises';
import { connectDatabase } from '../db/neon.mjs';
import { approvedSourceUrl, checkSource } from '../integrations/source-monitor.mjs';

const registry = JSON.parse((await readFile(new URL('../datasets/source_registry.json', import.meta.url), 'utf8')).replace(/^\uFEFF/, ''));
const targets = registry.map(source => approvedSourceUrl(source)).filter(Boolean);
if (!targets.length) {
  console.log('No sources approved for automated monitoring. No network checks attempted.');
} else {
  const sql = connectDatabase();
  for (const url of targets) {
    const [last] = await sql`
      SELECT status, etag, last_modified, checked_at
      FROM public.opportunity_source_checks
      WHERE source_url = ${url.href} ORDER BY id DESC LIMIT 1
    `;
    const waitHours = last?.status === 'failed' ? 2 : 23;
    if (last && Date.now() - Date.parse(last.checked_at) < waitHours * 3600000) continue;
    const [baseline] = await sql`
      SELECT etag, last_modified AS "lastModified" FROM public.opportunity_source_checks
      WHERE source_url = ${url.href} AND status IN ('baseline', 'review', 'unchanged')
      ORDER BY id DESC LIMIT 1
    `;
    const result = await checkSource(url, baseline);
    await sql`
      INSERT INTO public.opportunity_source_checks (source_url, status, http_status, etag, last_modified)
      VALUES (${url.href}, ${result.status}, ${result.httpStatus}, ${result.etag ?? null}, ${result.lastModified ?? null})
    `;
    console.log(url.hostname + ' ' + result.status);
  }
}
