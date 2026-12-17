import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { randomUUID } from 'node:crypto';
import { readProfile, sessionHash } from './account.mjs';
import { connectDatabase } from '../db/neon.mjs';
import { privateStorage, storageConfigured } from '../integrations/private-storage.mjs';
import { accountHasAccess } from '../account-access.mjs';
import { validatePassportPhoto } from '../integrations/passport-photo.mjs';
import { documentUnlocked } from '../integrations/document-access.mjs';
import { ageFromDateOfBirth } from '../src/profile-fields.js';

const app = express();
const paths = ['/api/profile-photo', '/'];
const maxBytes = 1024 * 1024;
const extensions = { 'image/jpeg': 'jpg', 'image/png': 'png' };
const objectKey = accountId => `${accountId}/profile/photo-${randomUUID()}.jpg`;

app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-origin' } }));
app.use((req, res, next) => {
  res.set({ 'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer' });
  if (req.method === 'GET') return next();
  const origin = req.get('origin');
  if (!origin || URL.parse(origin)?.host !== req.get('host') || req.get('sec-fetch-site') === 'cross-site') {
    return res.status(403).json({ error: 'invalid_request' });
  }
  next();
});
app.use(async (req, res, next) => {
  const account = await readProfile(req);
  if (!account) return res.status(401).json({ error: 'sign_in_required' });
  if (!accountHasAccess(account)) return res.status(403).json({ error: 'verification_required' });
  if (!await documentUnlocked(sessionHash(req), account)) return res.status(403).json({ error: 'vault_locked' });
  res.locals.account = account;
  next();
});

app.get(paths, async (req, res) => {
  const [row] = await connectDatabase()`
    SELECT object_key, media_type FROM public.profile_photos WHERE account_id = ${res.locals.account.id}
  `;
  if (!row) return res.status(404).json({ error: 'not_found' });
  const bytes = await (await privateStorage()).download(row.object_key);
  res.type(row.media_type).send(bytes);
});

const uploadLimit = rateLimit({ windowMs: 60_000, limit: 4, standardHeaders: 'draft-8', legacyHeaders: false,
  keyGenerator: (req, res) => res.locals.account.id, message: { error: 'try_later' } });

app.post(paths, uploadLimit, express.raw({ type: Object.keys(extensions), limit: maxBytes, inflate: false }), async (req, res) => {
  if (!storageConfigured()) return res.status(503).json({ error: 'storage_unavailable' });
  const type = req.is(Object.keys(extensions));
  if (!type || !Buffer.isBuffer(req.body)) return res.status(415).json({ error: 'invalid_file' });
  const account = res.locals.account;
  const age = ageFromDateOfBirth(account.details?.dateOfBirth);
  if (req.get('x-beneficiary-confirmed') !== '1') return res.status(400).json({ error: 'photo_consent' });
  if (age === null) return res.status(400).json({ error: 'birth_date_required' });
  const guardian = age < 18;
  if (guardian && (!account.profile_owner_id || req.get('x-guardian-confirmed') !== '1')) {
    return res.status(403).json({ error: 'guardian_consent' });
  }
  let result;
  try { result = await validatePassportPhoto(req.body, type); }
  catch { return res.status(503).json({ error: 'photo_validation_unavailable' }); }
  if (result.error) return res.status(422).json({ error: result.error });
  const sql = connectDatabase();
  const storage = await privateStorage();
  const nextKey = objectKey(account.id);
  const [previous] = await sql`SELECT object_key FROM public.profile_photos WHERE account_id = ${account.id}`;
  await storage.upload(nextKey, result.bytes, result.type);
  try {
    const [saved] = await sql`
      INSERT INTO public.profile_photos (account_id, object_key, media_type, byte_size, validated_at, guardian_confirmed)
      VALUES (${account.id}, ${nextKey}, ${result.type}, ${result.bytes.length}, now(), ${guardian})
      ON CONFLICT (account_id) DO UPDATE SET object_key = EXCLUDED.object_key,
        media_type = EXCLUDED.media_type, byte_size = EXCLUDED.byte_size, updated_at = now(),
        validated_at = EXCLUDED.validated_at, guardian_confirmed = EXCLUDED.guardian_confirmed
      WHERE profile_photos.object_key = ${previous?.object_key ?? null}
      RETURNING account_id
    `;
    if (!saved) {
      await storage.remove(nextKey).catch(() => {});
      return res.status(409).json({ error: 'photo_changed' });
    }
  } catch (error) {
    await storage.remove(nextKey).catch(() => {});
    throw error;
  }
  if (previous?.object_key && previous.object_key !== nextKey) await storage.remove(previous.object_key).catch(() => {});
  res.status(201).json({ uploaded: true });
});

app.delete(paths, async (req, res) => {
  const account = res.locals.account;
  const sql = connectDatabase();
  const [row] = await sql`SELECT object_key FROM public.profile_photos WHERE account_id = ${account.id}`;
  if (!row) return res.status(204).end();
  await (await privateStorage()).remove(row.object_key);
  await sql`DELETE FROM public.profile_photos WHERE account_id = ${account.id} AND object_key = ${row.object_key}`;
  res.status(204).end();
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if ([400, 413, 415].includes(error.status)) return res.status(error.status).json({ error: 'invalid_file' });
  res.status(503).json({ error: 'storage_unavailable' });
});

export default app;
