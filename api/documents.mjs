import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { createHash, randomUUID } from 'node:crypto';
import { readProfile, sessionHash, verifyAccountPassword } from './account.mjs';
import { connectDatabase } from '../db/neon.mjs';
import { categories, documentTypes, makePdfPreview, maxDocumentBytes, maxDocumentPages, screenDocument } from '../integrations/document-screening.mjs';
import { privateStorage, storageConfigured } from '../integrations/private-storage.mjs';
import { accountHasAccess } from '../account-access.mjs';
import { auditVault, documentTicket, documentUnlockRemaining, validDocumentTicket } from '../integrations/document-access.mjs';
import { ageFromDateOfBirth } from '../src/profile-fields.js';
import { academicPeriods, academicStages, certificateReferences, documentCategoriesForAge } from '../src/document-types.js';
import { documentPlans } from '../src/document-planning.js';

const app = express();
const paths = ['/api/documents', '/'];
const validId = id => typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
const date = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const key = (account, id, type) => account.id + '/' + id + '.' + documentTypes[type];

function metadata(input) {
  const { name, category, issued = null, expires = null, academic = {} } = input;
  if (typeof name !== 'string' || !name.trim() || name.length > 100 || /[\p{Cc}]/u.test(name) ||
      !categories.includes(category) || issued !== null && !date(issued) ||
      expires !== null && !date(expires) || issued && expires && issued > expires) return null;
  if (!academic || typeof academic !== 'object' || Array.isArray(academic)) return null;
  const { stage = '', year = '', period = '', number = '' } = academic;
  if ((stage && !academicStages.some(([key]) => stage === key)) ||
      (period && !academicPeriods.some(([key]) => period === key)) ||
      (year && !/^(19|20)\d\d(?:-\d\d)?$/.test(year)) || (number && !/^(?:[1-9]|1[0-2])$/.test(number))) return null;
  const meta = ['marksheet', 'degree'].includes(category) ? { stage, year, period, number } : {};
  return { name: name.trim(), category, issued, expires, meta };
}

app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-origin' } }));
app.use((req, res, next) => {
  res.set({ 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' });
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
  res.locals.session = sessionHash(req);
  if (!(req.method === 'POST' && req.query.view === 'unlock')) {
    res.locals.unlockRemainingMs = await documentUnlockRemaining(res.locals.session, account);
    if (res.locals.unlockRemainingMs === 0) return res.status(403).json({ error: 'vault_locked' });
  }
  next();
});

async function ownedDocument(sql, account, id) {
  if (id === 'passport-photo') {
    const [photo] = await sql`
      SELECT object_key, media_type FROM public.profile_photos
      WHERE account_id = ${account.id} AND validated_at IS NOT NULL
    `;
    return photo ? { ...photo, id, account_id: account.id } : undefined;
  }
  if (!validId(id)) return undefined;
  const [doc] = await sql`
    SELECT d.id, d.account_id, d.media_type, d.category FROM public.vault_documents d
    WHERE d.id = ${id} AND d.state = 'ready' AND (d.account_id = ${account.id} OR (
      d.category = 'income' AND d.account_id = ${account.profile_owner_id ?? account.id} AND EXISTS (
        SELECT 1 FROM public.vault_document_shares s WHERE s.document_id = d.id AND s.profile_id = ${account.id}
      )))
  `;
  return doc;
}

app.get(paths, async (req, res) => {
  const account = res.locals.account;
  const sql = connectDatabase();
  if (req.query.id === undefined) {
    const opportunity = req.query.opportunity;
    if (opportunity !== undefined && (typeof opportunity !== 'string' || !/^[a-z0-9-]{1,120}$/.test(opportunity))) {
      return res.status(400).json({ error: 'invalid_request' });
    }
    const plan = typeof opportunity === 'string' && Object.hasOwn(documentPlans, opportunity) ? documentPlans[opportunity] : undefined;
    const allowed = [...new Set([...(plan?.fresh ?? []), ...(plan?.renewal ?? [])].map(item => item.category))];
    const documents = await sql`
      SELECT d.id, d.name, d.category, d.media_type, d.byte_size, d.issue_date::text, d.expiry_date::text,
        d.state, d.document_meta, d.account_id <> ${account.id} AS shared
      FROM public.vault_documents d WHERE (${opportunity === undefined} OR d.category = ANY(${allowed}::text[])) AND (d.account_id = ${account.id} OR (
        d.account_id = ${account.profile_owner_id ?? account.id} AND d.category = 'income' AND d.state = 'ready' AND EXISTS (
          SELECT 1 FROM public.vault_document_shares s WHERE s.document_id = d.id AND s.profile_id = ${account.id}
        )))
      ORDER BY d.created_at DESC LIMIT 100
    `;
    const [photo] = opportunity === undefined || allowed.includes('passport-photo') ? await sql`
      SELECT media_type, byte_size, validated_at::date::text AS issue_date FROM public.profile_photos
      WHERE account_id = ${account.id} AND validated_at IS NOT NULL
    ` : [];
    if (photo) documents.unshift({ ...photo, id: 'passport-photo', name: 'Passport-Size Photograph', category: 'passport-photo', state: 'ready' });
    const selectedCertificates = Object.fromEntries(Object.values(certificateReferences).map(key => {
      const id = account.details?.[key];
      return [key, documents.some(doc => doc.id === id && doc.state === 'ready') ? id : null];
    }));
    return res.json({ documents, selectedCertificates, configured: storageConfigured(), sharedDevice: account.shared_device === true,
      unlockRemainingMs: res.locals.unlockRemainingMs });
  }
  const row = await ownedDocument(sql, account, req.query.id);
  if (!row) return res.status(404).json({ error: 'not_found' });
  const view = req.query.preview === '1' ? 'preview' : 'download';
  const page = req.query.page;
  if (page !== undefined && (typeof page !== 'string' || !/^[1-9]\d*$/.test(page) || Number(page) > maxDocumentPages ||
    view !== 'preview' || row.media_type !== 'application/pdf')) return res.status(400).json({ error: 'invalid_request' });
  const purpose = page === undefined ? view : `${view}:${page}`;
  if (req.query.view === 'access') {
    const ticket = documentTicket(res.locals.session, account.id, row.id, purpose);
    const query = new URLSearchParams({ profile_id: account.id, id: row.id, preview: view === 'preview' ? '1' : '0', ticket });
    if (page !== undefined) query.set('page', page);
    return res.json({ url: '/api/documents?' + query });
  }
  if (!validDocumentTicket(req.query.ticket, res.locals.session, account.id, row.id, purpose)) {
    return res.status(403).json({ error: 'access_expired' });
  }
  await auditVault(account, view);
  const storage = await privateStorage();
  const bytes = await storage.download(row.object_key ?? key({ id: row.account_id }, row.id, row.media_type));
  if (view === 'preview') {
    if (row.media_type === 'application/pdf') {
      const preview = await makePdfPreview(bytes, Number(page ?? 1));
      if (!preview) return res.status(404).json({ error: 'not_found' });
      return res.set('X-Document-Pages', String(preview.pages)).type('image/jpeg').send(preview.image);
    }
    return res.type(row.media_type).send(bytes);
  }
  res.type(row.media_type);
  res.attachment('document.' + documentTypes[row.media_type]);
  res.send(bytes);
});

const sensitiveLimit = rateLimit({ windowMs: 60_000, limit: 8, legacyHeaders: false, standardHeaders: 'draft-8',
  keyGenerator: (req, res) => res.locals.account.profile_owner_id ?? res.locals.account.id,
  message: { error: 'try_later' } });

app.post(paths, (req, res, next) => {
  if (!['unlock', 'share', 'unshare', 'select'].includes(req.query.view)) return next();
  sensitiveLimit(req, res, () => express.json({ limit: '2kb' })(req, res, async error => {
    if (error) return next(error);
    try {
      const { account, session } = res.locals;
      const sql = connectDatabase();
      if (req.query.view === 'select') {
        const doc = await ownedDocument(sql, account, req.body?.id);
        const key = doc?.category && Object.hasOwn(certificateReferences, doc.category) && certificateReferences[doc.category];
        if (!key) return res.status(404).json({ error: 'not_found' });
        await sql`
          UPDATE public.app_accounts
          SET details = coalesce(details, '{}'::jsonb) || jsonb_build_object(${key}::text, ${doc.id}::text)
          WHERE id = ${account.id}
        `;
        return res.json({ selected: doc.id, category: doc.category });
      }
      if (req.query.view === 'unlock') {
        if (!await verifyAccountPassword(account.profile_owner_id ?? account.id, req.body?.password)) {
          await auditVault(account, 'unlock_denied');
          return res.status(403).json({ error: 'invalid_credentials' });
        }
        await sql`
          INSERT INTO public.vault_unlocks (session_hash, profile_id, expires_at)
          VALUES (${session}, ${account.id}, now() + interval '5 minutes')
          ON CONFLICT (session_hash, profile_id) DO UPDATE SET expires_at = EXCLUDED.expires_at
        `;
        await auditVault(account, 'unlock');
        return res.json({ unlocked: true });
      }
      const { id, target, consent } = req.body ?? {};
      if (account.profile_owner_id || !validId(id) || !validId(target) || consent !== true) {
        return res.status(400).json({ error: 'invalid_request' });
      }
      const [eligible] = await sql`
        SELECT p.id FROM public.app_accounts p, public.vault_documents d
        WHERE p.id = ${target} AND p.profile_owner_id = ${account.id}
          AND d.id = ${id} AND d.account_id = ${account.id} AND d.category = 'income' AND d.state = 'ready'
      `;
      if (!eligible) return res.status(404).json({ error: 'not_found' });
      if (req.query.view === 'share') {
        await sql`INSERT INTO public.vault_document_shares (document_id, profile_id) VALUES (${id}, ${target}) ON CONFLICT DO NOTHING`;
      } else {
        await sql`DELETE FROM public.vault_document_shares WHERE document_id = ${id} AND profile_id = ${target}`;
      }
      await auditVault(account, req.query.view);
      return res.json({ updated: true });
    } catch (caught) { next(caught); }
  }));
});

const uploadLimit = rateLimit({ windowMs: 60_000, limit: 6, legacyHeaders: false, standardHeaders: 'draft-8',
  keyGenerator: (req, res) => res.locals.account.id, message: { error: 'screening_busy' } });

app.post(paths, uploadLimit, express.raw({ type: Object.keys(documentTypes), limit: maxDocumentBytes, inflate: false }), async (req, res) => {
  if (!storageConfigured()) return res.status(503).json({ error: 'storage_unavailable' });
  const type = req.is(Object.keys(documentTypes));
  if (!type || !Buffer.isBuffer(req.body)) return res.status(415).json({ error: 'invalid_file' });
  if (req.get('x-document-consent') !== '1') return res.status(400).json({ error: 'invalid_request' });
  const account = res.locals.account;
  const age = ageFromDateOfBirth(account.details?.dateOfBirth);
  if (age === null) return res.status(400).json({ error: 'birth_date_required' });
  if (!documentCategoriesForAge(age).includes(req.get('x-document-category'))) return res.status(422).json({ error: 'invalid_request' });
  const guardian = age < 18;
  if (guardian && (!account.profile_owner_id || req.get('x-guardian-confirmed') !== '1')) {
    return res.status(403).json({ error: 'guardian_consent' });
  }
  let name;
  let academic;
  try {
    name = decodeURIComponent(req.get('x-document-name') ?? '');
    academic = JSON.parse(req.get('x-document-academic') ?? '{}');
  } catch { return res.status(400).json({ error: 'invalid_request' }); }
  const info = metadata({ name, category: req.get('x-document-category'),
    issued: req.get('x-document-issued') || null, expires: req.get('x-document-expires') || null, academic });
  if (!info) return res.status(400).json({ error: 'invalid_request' });
  const sql = connectDatabase();
  const hash = createHash('sha256').update(account.id).update(req.body).digest('hex');
  const [duplicate] = await sql`
    SELECT id FROM public.vault_documents WHERE account_id = ${account.id} AND content_hash = ${hash} AND state <> 'deleting'
  `;
  if (duplicate) return res.status(409).json({ error: 'duplicate_document', id: duplicate.id });
  const screened = await screenDocument(req.body, type, info.category, req.get('x-document-type-confirmed') === '1');
  if (screened.error) return res.status(screened.error === 'screening_busy' ? 429 : 422).json({ error: screened.error });
  const storage = await privateStorage();
  const id = randomUUID();
  const path = key(account, id, type);
  const [created] = await sql`
    INSERT INTO public.vault_documents (id, account_id, name, category, media_type, byte_size, issue_date, expiry_date, state,
      document_meta, content_hash, beneficiary_confirmed_at, guardian_confirmed)
    SELECT ${id}, ${account.id}, ${info.name}, ${info.category}, ${type}, ${screened.bytes.length},
           ${info.issued}::date, ${info.expires}::date, 'uploading', ${JSON.stringify(info.meta)}::jsonb, ${hash}, now(), ${guardian}
    WHERE (SELECT count(*) FROM public.vault_documents WHERE account_id = ${account.id}) < 100
    ON CONFLICT DO NOTHING RETURNING id
  `;
  if (!created) {
    const [existing] = await sql`SELECT id FROM public.vault_documents WHERE account_id = ${account.id} AND content_hash = ${hash} AND state <> 'deleting'`;
    return res.status(409).json(existing ? { error: 'duplicate_document', id: existing.id } : { error: 'vault_limit' });
  }
  try {
    await storage.upload(path, screened.bytes, type);
    const reference = Object.hasOwn(certificateReferences, info.category) ? certificateReferences[info.category] : null;
    await sql`
      WITH ready AS (
        UPDATE public.vault_documents SET state = 'ready' WHERE id = ${id} AND account_id = ${account.id} RETURNING id
      )
      UPDATE public.app_accounts
      SET details = coalesce(details, '{}'::jsonb) || jsonb_build_object(${reference}::text, (SELECT id::text FROM ready))
      WHERE id = ${account.id} AND ${reference}::text IS NOT NULL AND EXISTS (SELECT 1 FROM ready)
        AND NOT EXISTS (
          SELECT 1 FROM public.vault_documents d WHERE d.id::text = (details ->> ${reference}::text)
            AND d.category = ${info.category} AND d.state = 'ready'
        )
    `;
  } catch (error) {
    try {
      await storage.remove(path);
      await sql`DELETE FROM public.vault_documents WHERE id = ${id} AND account_id = ${account.id}`;
    } catch { /* Keep the owned metadata entry so the user can retry deletion. */ }
    throw error;
  }
  await auditVault(account, 'upload');
  res.status(201).json({ id, suggested: screened.suggested });
});

app.patch(paths, express.json({ limit: '4kb' }), async (req, res) => {
  const id = req.query.id;
  const info = metadata(req.body ?? {});
  if (!validId(id) || !info) return res.status(400).json({ error: 'invalid_request' });
  const [row] = await connectDatabase()`
    UPDATE public.vault_documents SET name = ${info.name}, issue_date = ${info.issued}::date, expiry_date = ${info.expires}::date,
      document_meta = ${JSON.stringify(info.meta)}::jsonb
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
  await auditVault(account, 'delete');
  res.status(204).end();
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.status === 413 || error.status === 415) return res.status(error.status).json({ error: 'invalid_file' });
  if (error.status === 400) return res.status(400).json({ error: 'invalid_request' });
  res.status(503).json({ error: 'storage_unavailable' });
});
export default app;
