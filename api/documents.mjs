import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { randomUUID } from 'node:crypto';
import { readProfile } from './account.mjs';
import { connectDatabase } from '../db/neon.mjs';
import { categories, documentTypes, makePdfPreview, maxDocumentBytes, screenDocument } from '../integrations/document-screening.mjs';
import { privateStorage, storageConfigured } from '../integrations/private-storage.mjs';
import { accountHasAccess } from '../account-access.mjs';

const app = express();
const paths = ['/api/documents', '/'];
const validId = id => typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
const date = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const key = (account, id, type) => account.id + '/' + id + '.' + documentTypes[type];

function metadata(input) {
  const { name, category, issued = null, expires = null } = input;
  if (typeof name !== 'string' || !name.trim() || name.length > 100 || /[\p{Cc}]/u.test(name) ||
      !categories.includes(category) || issued !== null && !date(issued) ||
      expires !== null && !date(expires) || issued && expires && issued > expires) return null;
  return { name: name.trim(), category, issued, expires };
}

app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-origin' } }));
app.use((req, res, next) => {
  res.set('Cache-Control', 'private, no-store');
  const origin = req.get('origin');
  if (req.method !== 'GET' && (!origin || URL.parse(origin)?.host !== req.get('host') ||
      req.get('sec-fetch-site') === 'cross-site')) return res.status(403).json({ error: 'invalid_request' });
  next();
});
app.use(async (req, res, next) => {
  const account = await readProfile(req);
  if (!account) return res.status(401).json({ error: 'sign_in_required' });
  if (!accountHasAccess(account)) return res.status(403).json({ error: 'verification_required' });
  res.locals.account = account;
  next();
});

app.get(paths, async (req, res) => {
  const account = res.locals.account;
  const sql = connectDatabase();
  if (req.query.id === undefined) {
    const documents = await sql`
      SELECT id, name, category, media_type, byte_size, issue_date::text, expiry_date::text, state
      FROM public.vault_documents WHERE account_id = ${account.id}
      ORDER BY created_at DESC LIMIT 100
    `;
    return res.json({ documents, configured: storageConfigured() });
  }
  if (!validId(req.query.id)) return res.status(404).json({ error: 'not_found' });
  const [row] = await sql`
    SELECT id, media_type FROM public.vault_documents
    WHERE id = ${req.query.id} AND account_id = ${account.id} AND state = 'ready'
  `;
  if (!row) return res.status(404).json({ error: 'not_found' });
  const storage = await privateStorage();
  const bytes = await storage.download(key(account, row.id, row.media_type));
  if (req.query.preview === '1') {
    if (row.media_type === 'application/pdf') return res.type('image/jpeg').send(await makePdfPreview(bytes));
    return res.type(row.media_type).send(bytes);
  }
  res.type(row.media_type);
  res.attachment('document.' + documentTypes[row.media_type]);
  res.send(bytes);
});

const uploadLimit = rateLimit({ windowMs: 60_000, limit: 6, legacyHeaders: false, standardHeaders: 'draft-8',
  keyGenerator: (req, res) => res.locals.account.id, message: { error: 'screening_busy' } });

app.post(paths, uploadLimit, express.raw({ type: Object.keys(documentTypes), limit: maxDocumentBytes, inflate: false }), async (req, res) => {
  if (!storageConfigured()) return res.status(503).json({ error: 'storage_unavailable' });
  const type = req.is(Object.keys(documentTypes));
  if (!type || !Buffer.isBuffer(req.body)) return res.status(415).json({ error: 'invalid_file' });
  if (req.get('x-document-consent') !== '1') return res.status(400).json({ error: 'invalid_request' });
  let name;
  try { name = decodeURIComponent(req.get('x-document-name') ?? ''); } catch { return res.status(400).json({ error: 'invalid_request' }); }
  const info = metadata({ name, category: req.get('x-document-category'),
    issued: req.get('x-document-issued') || null, expires: req.get('x-document-expires') || null });
  if (!info) return res.status(400).json({ error: 'invalid_request' });
  const screened = await screenDocument(req.body, type, info.category);
  if (screened.error) return res.status(screened.error === 'screening_busy' ? 429 : 422).json({ error: screened.error });
  const account = res.locals.account;
  const sql = connectDatabase();
  const storage = await privateStorage();
  const id = randomUUID();
  const path = key(account, id, type);
  const [created] = await sql`
    INSERT INTO public.vault_documents (id, account_id, name, category, media_type, byte_size, issue_date, expiry_date, state)
    SELECT ${id}, ${account.id}, ${info.name}, ${info.category}, ${type}, ${screened.bytes.length},
           ${info.issued}::date, ${info.expires}::date, 'uploading'
    WHERE (SELECT count(*) FROM public.vault_documents WHERE account_id = ${account.id}) < 100 RETURNING id
  `;
  if (!created) return res.status(409).json({ error: 'vault_limit' });
  try {
    await storage.upload(path, screened.bytes, type);
    await sql`UPDATE public.vault_documents SET state = 'ready' WHERE id = ${id} AND account_id = ${account.id}`;
  } catch (error) {
    try {
      await storage.remove(path);
      await sql`DELETE FROM public.vault_documents WHERE id = ${id} AND account_id = ${account.id}`;
    } catch { /* Keep the owned metadata entry so the user can retry deletion. */ }
    throw error;
  }
  res.status(201).json({ id });
});

app.patch(paths, express.json({ limit: '4kb' }), async (req, res) => {
  const id = req.query.id;
  const info = metadata(req.body ?? {});
  if (!validId(id) || !info) return res.status(400).json({ error: 'invalid_request' });
  const [row] = await connectDatabase()`
    UPDATE public.vault_documents SET name = ${info.name}, issue_date = ${info.issued}::date, expiry_date = ${info.expires}::date
    WHERE id = ${id} AND account_id = ${res.locals.account.id} AND state = 'ready' AND category = ${info.category}
    RETURNING id
  `;
  if (!row) return res.status(404).json({ error: 'not_found' });
  res.json({ id });
});

app.delete(paths, async (req, res) => {
  const id = req.query.id;
  if (!validId(id)) return res.status(404).json({ error: 'not_found' });
  const account = res.locals.account;
  const sql = connectDatabase();
  const [row] = await sql`
    UPDATE public.vault_documents SET state = 'deleting'
    WHERE id = ${id} AND account_id = ${account.id}
      AND (state <> 'uploading' OR created_at < now() - interval '2 minutes')
    RETURNING id, media_type
  `;
  if (!row) return res.status(404).json({ error: 'not_found' });
  await (await privateStorage()).remove(key(account, row.id, row.media_type));
  await sql`DELETE FROM public.vault_documents WHERE id = ${id} AND account_id = ${account.id} AND state = 'deleting'`;
  res.status(204).end();
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.status === 413 || error.status === 415) return res.status(error.status).json({ error: 'invalid_file' });
  if (error.status === 400) return res.status(400).json({ error: 'invalid_request' });
  res.status(503).json({ error: 'storage_unavailable' });
});
export default app;
