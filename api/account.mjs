import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { connectDatabase } from '../db/neon.mjs';
import { studentReport } from '../src/student-report.js';
import { documents } from '../src/documents.js';
import { configuredGeminiModel, guideAnswer, guideConfigured, transcribeSpeech } from '../integrations/guide-answer.mjs';
import { accountEmailIssue, consumeEmailToken, sendAccountEmail } from '../integrations/account-email.mjs';
import { academicReviewKeys, ageFromDateOfBirth, localCalendarDate, profileCompletion, profileDetails, validateProfilePayload, validDateOfBirth } from '../src/profile-fields.js';
import { educationIssues } from '../src/education-profile.js';
import { certificateReferences } from '../src/document-types.js';
import { validateLGDProfileLocation } from '../db/locations.mjs';
import { isApplicationStatus } from '../src/application-status.js';
import { beginGoogle, finishGoogle, googleConfigured } from '../integrations/google-auth.mjs';
import { changeConversation, listConversations, loadConversation, saveGuideTurn, validConversationId } from '../db/conversations.mjs';
import { privateStorage, storageConfigured } from '../integrations/private-storage.mjs';
import { accountHasAccess, exposeAccessPolicy } from '../account-access.mjs';

const derive = promisify(scrypt);
const app = express();
const protectedDetails = [...academicReviewKeys, ...Object.values(certificateReferences)];
const profileInput = details => Object.fromEntries(Object.entries(details).filter(([key]) =>
  !protectedDetails.includes(key) && !['profileReviewRequired', 'profileSavedSteps'].includes(key)));
const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
const cookieName = isProduction ? '__Host-cme_session' : 'cme_session';
const oauthCookie = isProduction ? '__Host-cme_oauth' : 'cme_oauth';
const cookie = { httpOnly: true, secure: isProduction, sameSite: 'lax', path: '/' };
const duration = 7 * 86400_000;
const categories = new Set(['student', 'farmer', 'agricultural-worker', 'labourer', 'construction-worker',
  'salaried', 'self-employed', 'entrepreneur', 'homemaker', 'unemployed', 'retired', 'senior',
  'disability', 'low-income', 'citizen', 'woman', 'other']);
const dummyHash = '0'.repeat(32) + ':' + '0'.repeat(128);
const hashToken = token => createHash('sha256').update(token).digest('hex');
const isAdmin = account => Boolean(account?.email_verified_at && process.env.ADMIN_ACCOUNT_ID === account.id);

async function removeProfilePhoto(sql, accountId) {
  const photos = await sql`
    SELECT p.object_key FROM public.profile_photos p JOIN public.app_accounts a ON a.id = p.account_id
    WHERE a.id = ${accountId} OR a.profile_owner_id = ${accountId}
  `;
  if (!photos.length) return;
  if (!storageConfigured()) throw new Error('Private storage is unavailable');
  const storage = await privateStorage();
  for (const photo of photos) await storage.remove(photo.object_key);
}

async function hasPrivateDocuments(sql, accountId) {
  const [result] = await sql`
    SELECT EXISTS (SELECT 1 FROM public.vault_documents d JOIN public.app_accounts a ON a.id = d.account_id
      WHERE a.id = ${accountId} OR a.profile_owner_id = ${accountId}) AS present
  `;
  return result?.present === true;
}

function validDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= '2000-01-01' &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

async function passwordHash(password, salt) {
  const digest = await derive(password, salt, 64, { N: 32768, maxmem: 64 * 1024 * 1024 });
  return digest.toString('hex');
}

function readCookie(req, name) {
  return req.headers.cookie?.split(';').map(part => part.trim()).find(part => part.startsWith(name + '='))?.slice(name.length + 1);
}

export function sessionHash(req) {
  const token = readCookie(req, cookieName);
  return /^[a-f0-9]{64}$/.test(token ?? '') ? hashToken(token) : null;
}

export async function verifyAccountPassword(accountId, password) {
  if (typeof password !== 'string' || password.length > 128) return false;
  const [row] = await connectDatabase()`SELECT password_hash FROM public.app_accounts WHERE id = ${accountId} AND profile_owner_id IS NULL`;
  const stored = row?.password_hash ?? dummyHash;
  const [salt, digest] = stored.split(':');
  const actual = await passwordHash(password, salt);
  return timingSafeEqual(Buffer.from(actual, 'hex'), Buffer.from(digest, 'hex')) && stored !== dummyHash;
}

export async function readAccount(req) {
  const token = sessionHash(req);
  if (!token) return null;
  const sql = connectDatabase();
  const [account] = await sql`
    WITH refreshed AS (
      UPDATE public.app_sessions SET last_active_at = now()
      WHERE token_hash = ${token} AND expires_at > now() AND shared_device
        AND last_active_at BETWEEN now() - interval '10 minutes' AND now() - interval '1 minute'
    )
    SELECT a.id, a.email, a.name, a.categories, a.state, a.district, a.email_verified_at, a.details, s.shared_device,
           a.google_subject IS NOT NULL AS google_linked,
           EXISTS (SELECT 1 FROM public.profile_photos p WHERE p.account_id = a.id) AS has_profile_photo
    FROM public.app_sessions s JOIN public.app_accounts a ON a.id = s.account_id
    WHERE s.token_hash = ${token} AND s.expires_at > now() AND a.profile_owner_id IS NULL
      AND (NOT s.shared_device OR s.last_active_at >= now() - interval '10 minutes')
  `;
  return exposeAccessPolicy(account);
}

function profileAccount(row, owner) {
  return row ? exposeAccessPolicy({
    ...row, email: owner.email, email_verified_at: owner.email_verified_at,
    google_linked: false, admin: false, profile_owner_id: owner.id, shared_device: owner.shared_device
  }) : null;
}

export async function readProfile(req, owner = undefined) {
  owner ??= await readAccount(req);
  const profileId = req.query.profile_id;
  if (profileId === undefined || profileId === owner?.id) return owner;
  if (!accountHasAccess(owner) || typeof profileId !== 'string' ||
      !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/u.test(profileId)) return null;
  const [profile] = await connectDatabase()`
    SELECT a.id, a.name, a.categories, a.state, a.district, a.details,
           EXISTS (SELECT 1 FROM public.profile_photos p WHERE p.account_id = a.id) AS has_profile_photo
    FROM public.app_accounts a WHERE a.id = ${profileId} AND a.profile_owner_id = ${owner.id}
  `;
  return profileAccount(profile, owner);
}

async function startSession(res, accountId, remember = false, sharedDevice = false) {
  remember = remember && !sharedDevice;
  const token = randomBytes(32).toString('hex');
  const sql = connectDatabase();
  await sql`
    INSERT INTO public.app_sessions (token_hash, account_id, expires_at, shared_device)
    VALUES (${hashToken(token)}, ${accountId}, ${new Date(Date.now() + (remember ? duration : 12 * 3600_000)).toISOString()}, ${sharedDevice})
  `;
  res.cookie(cookieName, token, remember ? { ...cookie, maxAge: duration } : cookie);
}

app.disable('x-powered-by');
app.use(helmet());
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (req.method === 'GET') return next();
  const origin = req.get('origin');
  if (!req.is('application/json') || req.get('sec-fetch-site') === 'cross-site' ||
      (origin && URL.parse(origin)?.host !== req.get('host'))) {
    return res.status(403).json({ error: 'invalid_request' });
  }
  next();
});
const accountJson = express.json({ limit: '12kb' });
const speechJson = express.json({ limit: '400kb' });
app.use((req, res, next) => (req.method === 'POST' && req.query.view === 'speech' ? speechJson : accountJson)(req, res, next));

const limit = rateLimit({ windowMs: 15 * 60_000, limit: 25, standardHeaders: 'draft-8', legacyHeaders: false,
  message: { error: 'try_later' } });

const isGoogleFlow = req => req.query.view === 'google-start' || req.query.code !== undefined || req.query.error !== undefined;
app.get(['/api/account', '/'], (req, res, next) => {
  if (isGoogleFlow(req)) return limit(req, res, next);
  next();
}, async (req, res, next) => {
  const view = req.query.view;
  if (view === 'google-config') return res.json({ enabled: googleConfigured() });
  const beginning = view === 'google-start';
  if (!isGoogleFlow(req)) return next();
  if (!googleConfigured()) return res.redirect(303, '/#google-unavailable');
  if (beginning) {
    const intent = req.query.intent;
    if (!['login', 'register'].includes(intent) || (intent === 'register' && req.query.consent !== '1')) {
      return res.redirect(303, '/#google-unavailable');
    }
    const { attempt, destination } = beginGoogle(intent);
    res.cookie(oauthCookie, attempt, { ...cookie, maxAge: 10 * 60_000 });
    return res.redirect(303, destination.href);
  }
  res.set('Referrer-Policy', 'no-referrer');
  res.clearCookie(oauthCookie, cookie);
  try {
    const identity = await finishGoogle(req.query, readCookie(req, oauthCookie));
    const sql = connectDatabase();
    if (identity.intent === 'link' || identity.intent === 'delete') {
      const current = await readAccount(req);
      if (!current || current.id !== identity.accountId || !current.email_verified_at || current.email !== identity.email) {
        return res.redirect(303, '/#google-unavailable');
      }
      if (identity.intent === 'delete') {
        if (await hasPrivateDocuments(sql, current.id)) return res.redirect(303, '/#google-unavailable');
        await removeProfilePhoto(sql, current.id);
        const [deleted] = await sql`
          DELETE FROM public.app_accounts WHERE id = ${current.id} AND google_subject = ${identity.subject} RETURNING id
        `;
        if (!deleted) return res.redirect(303, '/#google-unavailable');
        res.clearCookie(cookieName, cookie);
        return res.redirect(303, '/#login');
      }
      const [linked] = await sql`
        UPDATE public.app_accounts SET google_subject = ${identity.subject}
        WHERE id = ${current.id} AND google_subject IS NULL RETURNING id
      `;
      return res.redirect(303, linked ? '/#profile' : '/#google-unavailable');
    }
    const [existing] = await sql`SELECT id FROM public.app_accounts WHERE google_subject = ${identity.subject}`;
    if (existing) {
      await startSession(res, existing.id);
      return res.redirect(303, '/#home');
    }
    if (identity.intent !== 'register') return res.redirect(303, '/#google-register-first');
    const [created] = await sql`
      INSERT INTO public.app_accounts (id, email, name, password_hash, consent_at, email_verified_at, google_subject)
      VALUES (${randomUUID()}, ${identity.email}, ${identity.name}, ${'0'.repeat(32) + ':' + randomBytes(64).toString('hex')},
        now(), now(), ${identity.subject})
      ON CONFLICT DO NOTHING RETURNING id
    `;
    if (!created) return res.redirect(303, '/#google-existing-account');
    await startSession(res, created.id);
    return res.redirect(303, '/#home');
  } catch {
    return res.redirect(303, '/#google-unavailable');
  }
});

app.get(['/api/account', '/'], async (req, res) => {
  if (req.query.view === 'email-config') return res.json({ enabled: !accountEmailIssue() });
  const owner = await readAccount(req);
  let account = owner;
  if (req.query.view === 'sessions') {
    if (!owner) return res.status(401).json({ error: 'sign_in_required' });
    const sql = connectDatabase();
    const [sessions, [access]] = await Promise.all([
      sql`SELECT session_id AS id, created_at, expires_at, shared_device, token_hash = ${sessionHash(req)} AS current
        FROM public.app_sessions WHERE account_id = ${owner.id} AND expires_at > now()
          AND (NOT shared_device OR last_active_at >= now() - interval '10 minutes')
        ORDER BY created_at DESC LIMIT 50`,
      sql`SELECT count(*)::int AS failed_unlocks FROM public.vault_access_events
        WHERE account_id = ${owner.id} AND action = 'unlock_denied' AND happened_at >= now() - interval '24 hours'`
    ]);
    return res.json({ sessions, failedUnlocks: access.failed_unlocks });
  }
  if (req.query.view === 'profiles') {
    if (!accountHasAccess(owner)) return res.status(403).json({ error: 'verification_required' });
    const profiles = await connectDatabase()`
      SELECT id, name FROM public.app_accounts WHERE profile_owner_id = ${owner.id} ORDER BY name, id
    `;
    return res.json({ profiles: [{ id: owner.id, name: owner.name, primary: true }, ...profiles] });
  }
  if (req.query.view === 'admin') {
    if (!isAdmin(account)) return res.status(403).json({ error: 'sign_in_required' });
    const opportunities = await connectDatabase()`
      SELECT slug, title, published, deadline::text, last_verified_on::text
      FROM public.opportunities ORDER BY title LIMIT 200
    `;
    const sourceChecks = await connectDatabase()`
      SELECT source_url, status, http_status, checked_at
      FROM public.opportunity_source_checks ORDER BY id DESC LIMIT 25
    `;
    return res.json({ opportunities, sourceChecks });
  }
  if (req.query.view === 'guide') {
    return res.json({ enabled: Boolean(accountHasAccess(await readProfile(req, owner)) && guideConfigured()) });
  }
  if (['conversations', 'conversation'].includes(req.query.view)) {
    account = await readProfile(req, owner);
    if (!accountHasAccess(account)) return res.status(403).json({ error: 'verification_required' });
    if (req.query.view === 'conversations') return res.json({ conversations: await listConversations(account.id) });
    if (!validConversationId(req.query.id)) return res.status(400).json({ error: 'invalid_request' });
    const conversation = await loadConversation(account.id, req.query.id);
    if (!conversation) return res.status(404).json({ error: 'invalid_request' });
    return res.json({ conversation });
  }
  const report = req.query.view === 'report';
  const exporting = report || req.query.view === 'export';
  const reminders = req.query.view === 'reminders';
  account = await readProfile(req, owner);
  if (owner && !account) return res.status(404).json({ error: 'not_found' });
  if (!exporting && !reminders && req.query.view !== 'library') return res.json({ account: account ? { ...account, admin: isAdmin(account) } : null });
  if (!account) return res.status(401).json({ error: 'sign_in_required' });
  if (!accountHasAccess(account)) return res.status(403).json({ error: 'verification_required' });
  if (reminders) {
    const upcoming = await connectDatabase()`
      SELECT r.slug, r.title, r.kind, r.reminder_on::text FROM public.upcoming_application_reminders r
      JOIN public.opportunities o ON o.slug = r.slug
      WHERE r.account_id = ${account.id} AND o.source_metadata->>'application_status' = 'open'
        AND o.deadline >= r.reminder_on
      ORDER BY r.reminder_on, r.title, r.kind LIMIT 100
    `;
    return res.json({ reminders: upcoming });
  }
  const entries = await connectDatabase()`
    SELECT s.slug, s.status, s.documents, s.reminder_on::text, s.notes, s.submitted_on::text, o.title, o.provider,
           o.summary, o.summary_kn, o.category_tags, o.kind, o.source_url, o.international,
           o.source_metadata->>'cycle' AS cycle, o.source_metadata->>'application_status' AS application_status, o.deadline::text, o.last_verified_on::text,
           COALESCE(history.items, '[]'::jsonb) AS history
    FROM public.saved_opportunities s JOIN public.opportunities o ON o.slug = s.slug
    LEFT JOIN LATERAL (
      SELECT jsonb_agg(jsonb_build_object('status', events.status, 'at', events.changed_at) ORDER BY events.id DESC) AS items
      FROM (
        SELECT id, status, changed_at FROM public.application_status_history
        WHERE account_id = s.account_id AND slug = s.slug ORDER BY id DESC LIMIT 20
      ) events
    ) history ON true
    WHERE s.account_id = ${account.id}
      AND (${exporting} OR (o.published AND o.last_verified_on <= CURRENT_DATE))
    ORDER BY o.deadline NULLS LAST, o.title
  `;
  if (exporting) {
    const { name, email, state, district, categories, details, email_verified_at } = account;
    const data = { exportedAt: new Date().toISOString(), profile: { name, email, state, district, categories, details, email_verified_at }, entries };
    if (report) {
      const nonce = randomBytes(18).toString('base64');
      res.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-" + nonce + "'; base-uri 'none'; frame-ancestors 'none'");
      res.set('Referrer-Policy', 'no-referrer');
      return res.type('html').send(studentReport(data, req.query.lang === 'kn' ? 'kn' : 'en').replace('nonce="REPORT_NONCE"', 'nonce="' + nonce + '"'));
    }
    res.attachment('check-my-eligibility-data.json');
    return res.json(data);
  }
  res.json({ entries });
});

async function updateLibrary(req, res) {
  const account = await readProfile(req);
  if (!account) return res.status(401).json({ error: 'sign_in_required' });
  if (!accountHasAccess(account)) return res.status(403).json({ error: 'verification_required' });
  const { action, slug, status, document: documentId, ready, reminder, notes, submitted } = req.body;
  if (typeof slug !== 'string' || !/^[a-z0-9-]{1,100}$/.test(slug) ||
      (action === 'track' && !isApplicationStatus(status))) {
    return res.status(400).json({ error: 'invalid_request' });
  }
  const sql = connectDatabase();
  if (action === 'start-tracking') {
    const checklist = req.body.checklist;
    if (!checklist || typeof checklist !== 'object' || Array.isArray(checklist) ||
        Object.entries(checklist).some(([key, value]) =>
          typeof value !== 'boolean' || !Object.hasOwn(documents, slug) || !documents[slug].some(([id]) => id === key))) {
      return res.status(400).json({ error: 'invalid_request' });
    }
    const [entry] = await sql`
      WITH tracked AS (
        INSERT INTO public.saved_opportunities AS saved (account_id, slug, status, documents)
        SELECT ${account.id}, slug, 'preparing', ${JSON.stringify(checklist)}::jsonb
        FROM public.opportunities WHERE slug = ${slug} AND published AND last_verified_on <= CURRENT_DATE
        ON CONFLICT (account_id, slug) DO UPDATE
        SET status = CASE WHEN saved.status = 'saved' THEN 'preparing' ELSE saved.status END,
            documents = saved.documents || EXCLUDED.documents
        RETURNING account_id, slug, status
      ), history AS (
        INSERT INTO public.application_status_history (account_id, slug, status)
        SELECT account_id, slug, status FROM tracked
        WHERE status = 'preparing' AND NOT EXISTS (
          SELECT 1 FROM public.application_status_history h
          WHERE h.account_id = tracked.account_id AND h.slug = tracked.slug AND h.status = 'preparing'
        )
      )
      SELECT status FROM tracked
    `;
    if (!entry) return res.status(404).json({ error: 'not_found' });
    return res.json({ updated: true, status: entry.status });
  }
  if (action === 'application-notes') {
    if (typeof notes !== 'string' || notes.length > 750 || (submitted !== null && !validDate(submitted))) {
      return res.status(400).json({ error: 'invalid_request' });
    }
    await sql`
      UPDATE public.saved_opportunities SET notes = ${notes.trim()}, submitted_on = ${submitted}::date
      WHERE account_id = ${account.id} AND slug = ${slug}
    `;
    return res.json({ updated: true });
  }
  if (action === 'document') {
    if (typeof ready !== 'boolean' || !Object.hasOwn(documents, slug) || !documents[slug].some(([key]) => key === documentId)) {
      return res.status(400).json({ error: 'invalid_request' });
    }
    await sql`
      UPDATE public.saved_opportunities SET documents = jsonb_set(documents, ARRAY[${documentId}]::text[], to_jsonb(${ready}::boolean))
      WHERE account_id = ${account.id} AND slug = ${slug}
    `;
    return res.json({ updated: true });
  }
  if (action === 'reminder') {
    if (reminder !== null && !validDate(reminder)) {
      return res.status(400).json({ error: 'invalid_request' });
    }
    const [updated] = await sql`
      UPDATE public.saved_opportunities SET reminder_on = ${reminder}::date
      WHERE account_id = ${account.id} AND slug = ${slug}
        AND (${reminder}::date IS NULL OR EXISTS (
          SELECT 1 FROM public.opportunities o WHERE o.slug = ${slug} AND o.published
            AND o.source_metadata->>'application_status' = 'open'
            AND o.deadline >= ${reminder}::date
            AND ${reminder}::date >= (now() AT TIME ZONE 'Asia/Kolkata')::date
        ))
      RETURNING slug
    `;
    if (!updated && reminder !== null) return res.status(400).json({ error: 'invalid_request' });
    return res.json({ updated: true });
  }
  if (action === 'remove') {
    await sql`DELETE FROM public.saved_opportunities WHERE account_id = ${account.id} AND slug = ${slug}`;
  } else if (action === 'save') {
    await sql`
      INSERT INTO public.saved_opportunities (account_id, slug)
      SELECT ${account.id}, slug FROM public.opportunities
      WHERE slug = ${slug} AND published AND last_verified_on <= CURRENT_DATE
      ON CONFLICT DO NOTHING
    `;
  } else {
    await sql`
      WITH changed AS (
        UPDATE public.saved_opportunities SET status = ${status}
        WHERE account_id = ${account.id} AND slug = ${slug} AND status <> ${status}
        RETURNING account_id, slug, status
      )
      INSERT INTO public.application_status_history (account_id, slug, status)
      SELECT account_id, slug, status FROM changed
    `;
  }
  res.json({ updated: true });
}

app.post(['/api/account', '/'], limit, async (req, res) => {
  if (req.query.view === 'speech') {
    if (!accountHasAccess(await readAccount(req))) return res.status(401).json({ error: 'sign_in_required' });
    if (!configuredGeminiModel()) return res.status(503).json({ error: 'unavailable' });
    const { audio, mimeType, language } = req.body ?? {};
    if (typeof audio !== 'string' || audio.length < 64 || audio.length > 390_000 ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(audio) || !['audio/webm', 'audio/ogg', 'audio/m4a'].includes(mimeType) ||
        !['en', 'kn'].includes(language)) return res.status(400).json({ error: 'invalid_request' });
    try {
      return res.json({ transcript: await transcribeSpeech(audio, mimeType, language) });
    } catch {
      return res.status(503).json({ error: 'unavailable' });
    }
  }
  const { action, email: rawEmail, password, name: rawName, confirmPassword } = req.body ?? {};
  if (action === 'google-manage') {
    const current = await readAccount(req);
    const intent = req.body.intent;
    if (!current?.email_verified_at || !googleConfigured() ||
        !(intent === 'link' && !current.google_linked || intent === 'delete' && current.google_linked)) {
      return res.status(403).json({ error: 'invalid_request' });
    }
    const { attempt, destination } = beginGoogle(intent, current.id);
    res.cookie(oauthCookie, attempt, { ...cookie, maxAge: 10 * 60_000 });
    return res.json({ url: destination.href });
  }
  if (action === 'forgot-password' || action === 'send-verification') {
    const issue = accountEmailIssue();
    if (issue) return res.status(503).json({ error: issue });
    if (action === 'send-verification') {
      const account = await readAccount(req);
      if (!account) return res.status(401).json({ error: 'sign_in_required' });
      if (!account.email_verified_at) {
        try {
          await sendAccountEmail(account, 'verify');
        } catch (error) {
          console.error('Account verification mail failed:', error.providerStatus ?? error.name);
          return res.status(503).json({ error: 'email_delivery_failed' });
        }
      }
    } else {
      const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'invalid_request' });
      }
      const [account] = await connectDatabase()`
        SELECT id, email FROM public.app_accounts
        WHERE email = ${email} AND email_verified_at IS NOT NULL AND profile_owner_id IS NULL
      `;
      if (account) {
        try {
          await sendAccountEmail(account, 'reset');
        } catch (error) {
          console.error('Account reset mail failed:', error.providerStatus ?? error.name);
          if ((await readAccount(req))?.id === account.id) return res.status(503).json({ error: 'email_delivery_failed' });
        }
      }
    }
    return res.json({ accepted: true });
  }
  if (action === 'verify-email' || action === 'reset-password') {
    const { token } = req.body;
    if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return res.status(400).json({ error: 'bad_email_link' });
    let encoded;
    if (action === 'reset-password') {
      if (typeof password !== 'string' || password.length < 12 || password.length > 128 || password !== confirmPassword) {
        return res.status(400).json({ error: 'invalid_registration' });
      }
      const salt = randomBytes(16).toString('hex');
      encoded = salt + ':' + await passwordHash(password, salt);
    }
    if (!await consumeEmailToken(token, action === 'verify-email' ? 'verify' : 'reset', encoded)) {
      return res.status(400).json({ error: 'bad_email_link' });
    }
    if (action === 'reset-password') res.clearCookie(cookieName, cookie);
    return res.json({ accepted: true });
  }
  if (action === 'change-password') {
    const owner = await readAccount(req);
    if (!owner) return res.status(401).json({ error: 'sign_in_required' });
    if (typeof password !== 'string' || password.length < 12 || password.length > 128 || password !== confirmPassword) {
      return res.status(400).json({ error: 'invalid_registration' });
    }
    const sql = connectDatabase();
    const [previous] = await sql`SELECT password_hash FROM public.app_accounts WHERE id = ${owner.id}`;
    if (!previous || !await verifyAccountPassword(owner.id, req.body.currentPassword)) {
      return res.status(403).json({ error: 'invalid_credentials' });
    }
    const salt = randomBytes(16).toString('hex');
    const encoded = salt + ':' + await passwordHash(password, salt);
    const [changed] = await sql`
      WITH changed AS (
        UPDATE public.app_accounts SET password_hash = ${encoded}
        WHERE id = ${owner.id} AND password_hash = ${previous.password_hash} RETURNING id
      ), revoked AS (
        DELETE FROM public.app_sessions USING changed WHERE account_id = changed.id
      ), cleared AS (
        DELETE FROM public.account_email_tokens USING changed WHERE account_id = changed.id AND purpose = 'reset'
      ) SELECT id FROM changed
    `;
    if (!changed) return res.status(409).json({ error: 'invalid_credentials' });
    res.clearCookie(cookieName, cookie);
    return res.json({ accepted: true });
  }
  if (action === 'guide') {
    const account = await readProfile(req);
    if (!account) return res.status(401).json({ error: 'sign_in_required' });
    if (!accountHasAccess(account)) return res.status(403).json({ error: 'verification_required' });
    const { question, language, conversationId } = req.body;
    if (typeof question !== 'string' || !question.trim() || question.length > 300 || !['en', 'kn'].includes(language)) {
      return res.status(400).json({ error: 'invalid_request' });
    }
    let conversation;
    if (conversationId !== undefined) {
      if (!validConversationId(conversationId)) return res.status(400).json({ error: 'invalid_request' });
      conversation = await loadConversation(account.id, conversationId);
      if (!conversation) return res.status(404).json({ error: 'invalid_request' });
    }
    const result = await guideAnswer(question, language, conversation?.turns);
    if (conversation && result.answer) {
      const saved = await saveGuideTurn(account.id, conversation.id, question, result);
      if (!saved) return res.status(409).json({ error: 'invalid_request' });
    }
    return res.json(result);
  }
  if (['guide-create', 'guide-rename', 'guide-delete'].includes(action)) {
    const account = await readProfile(req);
    if (!accountHasAccess(account)) return res.status(403).json({ error: 'verification_required' });
    const { id, title: rawTitle } = req.body;
    const title = typeof rawTitle === 'string' ? rawTitle.trim() : '';
    if ((action !== 'guide-create' && !validConversationId(id)) || (action !== 'guide-delete' && (!title || title.length > 80))) {
      return res.status(400).json({ error: 'invalid_request' });
    }
    const conversation = await changeConversation(account.id, action, id, title);
    if (!conversation) return res.status(404).json({ error: 'invalid_request' });
    return res.json({ conversation });
  }
  if (action === 'logout') {
    const token = sessionHash(req);
    if (token) await connectDatabase()`DELETE FROM public.app_sessions WHERE token_hash = ${token}`;
    res.clearCookie(cookieName, cookie);
    return res.json({ account: null });
  }
  if (action === 'revoke-session') {
    const owner = await readAccount(req);
    if (!owner) return res.status(401).json({ error: 'sign_in_required' });
    if (typeof req.body.id !== 'string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(req.body.id)) {
      return res.status(400).json({ error: 'invalid_request' });
    }
    const [deleted] = await connectDatabase()`
      DELETE FROM public.app_sessions WHERE session_id = ${req.body.id} AND account_id = ${owner.id}
        AND token_hash <> ${sessionHash(req)} RETURNING session_id
    `;
    return res.status(deleted ? 200 : 404).json(deleted ? { revoked: true } : { error: 'not_found' });
  }
  if (action === 'academic-review') {
    const account = await readProfile(req);
    if (!accountHasAccess(account)) return res.status(403).json({ error: 'verification_required' });
    if (ageFromDateOfBirth(account.details?.dateOfBirth) === 0) return res.status(400).json({ error: 'invalid_request' });
    const { confirmed, ...input } = req.body.details ?? {};
    const details = profileDetails(input);
    const hasStudy = ['yes', 'current'].includes(details?.educationHistory);
    if (!details?.educationHistory || Object.keys(details).some(key => !academicReviewKeys.includes(key)) ||
        (hasStudy && confirmed !== true) || (!hasStudy && Object.keys(details).length > 1)) {
      return res.status(400).json({ error: 'invalid_request' });
    }
    const today = localCalendarDate();
    if (details.academicReviewOn && details.academicReviewOn < today) {
      return res.status(400).json({ error: 'past_reminder_date' });
    }
    if (hasStudy && !details.academicReviewOn && details.academicProgressStatus) {
      const nextYear = new Date();
      nextYear.setUTCDate(nextYear.getUTCDate() + 365);
      details.academicReviewOn = localCalendarDate(nextYear);
    }
    const [saved] = await connectDatabase()`
      UPDATE public.app_accounts SET details = (details - ${academicReviewKeys}::text[]) || ${JSON.stringify(details)}::jsonb
      WHERE id = ${account.id} RETURNING details
    `;
    return res.json({ account: { ...account, details: saved.details } });
  }
  const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
  if (!['register', 'login', 'delete'].includes(action) || typeof password !== 'string' || password.length > 128 ||
      (action !== 'delete' && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))) {
    return res.status(400).json({ error: 'invalid_request' });
  }
  const sql = connectDatabase();
  if (action === 'register') {
    if (req.body.consent !== true) return res.status(400).json({ error: 'invalid_request' });
    const name = typeof rawName === 'string' ? rawName.trim() : '';
    if (!name || name.length > 100 || password.length < 12 || password !== confirmPassword) {
      return res.status(400).json({ error: 'invalid_registration' });
    }
    const salt = randomBytes(16).toString('hex');
    const [account] = await sql`
      INSERT INTO public.app_accounts (id, email, name, password_hash, consent_at)
      VALUES (${randomUUID()}, ${email}, ${name}, ${salt + ':' + await passwordHash(password, salt)}, now())
      ON CONFLICT (email) DO NOTHING
      RETURNING id, email, name, categories, state, district, email_verified_at, details
    `;
    if (!account) return res.status(409).json({ error: 'registration_failed' });
    await startSession(res, account.id, false, req.body.sharedDevice === true);
    return res.status(201).json({ account: exposeAccessPolicy({ ...account, shared_device: req.body.sharedDevice === true }) });
  }
  const current = action === 'delete' ? await readAccount(req) : null;
  if (action === 'delete' && !current) return res.status(401).json({ error: 'sign_in_required' });
  const [account] = await sql`
    SELECT id, email, name, categories, state, district, email_verified_at, details, password_hash,
           google_subject IS NOT NULL AS google_linked,
           EXISTS (SELECT 1 FROM public.profile_photos p WHERE p.account_id = app_accounts.id) AS has_profile_photo
    FROM public.app_accounts
    WHERE profile_owner_id IS NULL
      AND CASE WHEN ${action} = 'delete' THEN id = ${current?.id ?? null}::uuid ELSE email = ${email} END
  `;
  const [salt, stored] = (account?.password_hash ?? dummyHash).split(':');
  const digest = await passwordHash(password, salt);
  const matches = timingSafeEqual(Buffer.from(digest, 'hex'), Buffer.from(stored, 'hex'));
  if (!account || !matches) return res.status(401).json({ error: 'invalid_credentials' });
  if (action === 'delete') {
    if (await hasPrivateDocuments(sql, account.id)) return res.status(409).json({ error: 'documents_remaining' });
    await removeProfilePhoto(sql, account.id);
    try {
      await sql`DELETE FROM public.app_accounts WHERE id = ${account.id}`;
    } catch (error) {
      if (error.code === '23503') return res.status(409).json({ error: 'documents_remaining' });
      throw error;
    }
    res.clearCookie(cookieName, cookie);
    return res.json({ account: null });
  }
  delete account.password_hash;
  await startSession(res, account.id, req.body.remember === true, req.body.sharedDevice === true);
  res.json({ account: exposeAccessPolicy({ ...account, admin: isAdmin(account), shared_device: req.body.sharedDevice === true }) });
});

app.put(['/api/account', '/'], async (req, res) => {
  if (['save', 'remove', 'track', 'start-tracking', 'document', 'reminder', 'application-notes'].includes(req.body?.action)) return updateLibrary(req, res);
  const owner = await readAccount(req);
  const current = await readProfile(req, owner);
  if (!current) return res.status(401).json({ error: 'sign_in_required' });
  if (!accountHasAccess(current)) return res.status(403).json({ error: 'verification_required' });
  if (req.body?.action === 'create-profile') {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    if (!name || name.length > 100 || req.body.consent !== true) return res.status(400).json({ error: 'invalid_request' });
    const id = randomUUID();
    const [profile] = await connectDatabase()`
      INSERT INTO public.app_accounts (id, email, name, password_hash, profile_owner_id, consent_at)
      VALUES (${id}, ${id + '@profiles.invalid'}, ${name}, ${dummyHash}, ${owner.id}, now())
      RETURNING id, name, categories, state, district, details
    `;
    return res.status(201).json({ account: profileAccount(profile, owner) });
  }
  if (req.body?.action === 'register-push') {
    if (current.profile_owner_id) return res.status(403).json({ error: 'invalid_request' });
    const token = req.body.token;
    if (typeof token !== 'string' || token.length < 20 || token.length > 4096 || /\s/.test(token) || req.body.consent !== true) {
      return res.status(400).json({ error: 'invalid_request' });
    }
    await connectDatabase()`
      INSERT INTO public.push_devices (account_id, token_hash, token, consented_at)
      VALUES (${current.id}, ${hashToken(token)}, ${token}, now())
      ON CONFLICT (account_id, token_hash) DO UPDATE SET token = EXCLUDED.token,
        consented_at = EXCLUDED.consented_at, last_seen_at = now()
    `;
    return res.json({ registered: true });
  }
  if (req.body?.action === 'admin-update') {
    if (!isAdmin(current)) return res.status(403).json({ error: 'sign_in_required' });
    const { slug, published, deadline, verified } = req.body;
    if (typeof slug !== 'string' || !/^[a-z0-9-]{1,100}$/.test(slug) || typeof published !== 'boolean' ||
        (deadline !== null && !validDate(deadline)) || (verified !== null && !validDate(verified)) ||
        (published && !verified)) {
      return res.status(400).json({ error: 'invalid_request' });
    }
    const [updated] = await connectDatabase()`
      UPDATE public.opportunities SET published = ${published}, deadline = ${deadline}::date,
        last_verified_on = ${verified}::date
      WHERE slug = ${slug} AND (${verified}::date IS NULL OR ${verified}::date <= CURRENT_DATE)
      RETURNING slug
    `;
    if (!updated) return res.status(422).json({ error: 'invalid_request' });
    return res.json({ updated: true });
  }
  const step = req.body?.action === 'profile-step' ? req.body.step : undefined;
  const partial = req.body?.action === 'profile-step' || req.body?.action === 'profile-finish';
  if (req.body?.action === 'profile-step' && (typeof step !== 'string' || !/^[a-zA-Z]{1,40}$/.test(step))) {
    return res.status(400).json({ error: 'invalid_request' });
  }
  if (partial && (!req.body.details || typeof req.body.details !== 'object' || Array.isArray(req.body.details))) {
    return res.status(400).json({ error: 'invalid_request' });
  }
  const currentDetails = current.details ?? {};
  const profile = partial ? {
    name: current.name, state: current.state ?? '', district: current.district ?? '', categories: current.categories,
    ...req.body, details: { ...currentDetails, ...req.body.details }
  } : req.body;
  if (step || req.body?.action === 'profile-draft') {
    const { name, state, district, categories: selected = [], details = {} } = profile;
    if ((typeof name !== 'string') || name.length > 100 || typeof state !== 'string' || state.length > 80 ||
        typeof district !== 'string' || district.length > 80 || !Array.isArray(selected) || selected.length > categories.size ||
        !selected.every(category => categories.has(category)) || !details || typeof details !== 'object' || Array.isArray(details)) {
      return res.status(400).json({ error: 'invalid_request' });
    }
    if (details?.pinCode && !/^\d{6}$/.test(details.pinCode)) return res.status(400).json({ error: 'invalid_pin_code', field: 'pinCode' });
    if (details.dateOfBirth && !validDateOfBirth(details.dateOfBirth)) return res.status(400).json({ error: 'invalid_date_of_birth', field: 'dateOfBirth' });
    const normalized = profileDetails(profileInput(details));
    if (!normalized) return res.status(400).json({ error: 'invalid_request' });
    const educationIssue = (!step || step === 'studyStatus')
      ? educationIssues(normalized, ageFromDateOfBirth(normalized.dateOfBirth), { draft: true })[0] : null;
    if (educationIssue) return res.status(400).json({ error: educationIssue.code, field: educationIssue.field });
    if (step || profileCompletion(current) < 100) normalized.profileReviewRequired = 'yes';
    const savedSteps = new Set((currentDetails.profileSavedSteps ?? '').split('|').filter(Boolean));
    if (step) savedSteps.add(step);
    if (savedSteps.size) normalized.profileSavedSteps = [...savedSteps].slice(0, 20).join('|');
    const [account] = await connectDatabase()`
      UPDATE public.app_accounts SET name = ${name.trim() || current.name}, state = ${state.trim()}, district = ${district.trim()},
        categories = ${[...new Set(selected)]}, details = ${JSON.stringify(normalized)}::jsonb ||
          COALESCE((SELECT jsonb_object_agg(key, value) FROM jsonb_each(details) WHERE key = ANY(${protectedDetails}::text[])), '{}'::jsonb),
        profile_updated_at = now()
      WHERE id = ${current.id} AND (${partial} = false OR
        (details = ${JSON.stringify(currentDetails)}::jsonb AND name = ${current.name}
          AND state IS NOT DISTINCT FROM ${current.state} AND district IS NOT DISTINCT FROM ${current.district}
          AND categories = ${current.categories}::text[]))
      RETURNING id, email, name, state, district, categories, email_verified_at, details,
        google_subject IS NOT NULL AS google_linked,
        EXISTS (SELECT 1 FROM public.profile_photos p WHERE p.account_id = app_accounts.id) AS has_profile_photo
    `;
    if (!account) return res.status(409).json({ error: 'profile_changed' });
    return res.json({ account: current.profile_owner_id ? profileAccount(account, owner) : exposeAccessPolicy({ ...account, admin: isAdmin(account), shared_device: owner.shared_device }) });
  }
  const { name, state, district, categories: selected, details = current.details } = profile ?? {};
  if (typeof name !== 'string' || !name.trim() || name.length > 100 ||
      typeof state !== 'string' || state.length > 80 || typeof district !== 'string' || district.length > 80 ||
      !Array.isArray(selected) || !selected.length || selected.length > categories.size || !selected.every(category => categories.has(category)) ||
      !details || typeof details !== 'object' || Array.isArray(details)) {
    return res.status(400).json({ error: 'invalid_request' });
  }
  const validation = validateProfilePayload({ name, state, district, categories: selected, details });
  if (validation.length) return res.status(400).json({ error: validation[0].code, field: validation[0].field });
  const locationError = validateLGDProfileLocation({ state, district, taluk: details.taluk });
  if (locationError) return res.status(400).json(locationError);
  const normalized = profileDetails(profileInput(details), selected);
  if (!normalized) return res.status(400).json({ error: 'invalid_request' });
  const [account] = await connectDatabase()`
    UPDATE public.app_accounts SET name = ${name.trim()}, state = ${state.trim()}, district = ${district.trim()},
      categories = ${[...new Set(selected)]}, details = ${JSON.stringify(normalized)}::jsonb ||
        COALESCE((SELECT jsonb_object_agg(key, value) FROM jsonb_each(details) WHERE key = ANY(${protectedDetails}::text[])), '{}'::jsonb),
      profile_updated_at = now()
    WHERE id = ${current.id} AND (${partial} = false OR
      (details = ${JSON.stringify(currentDetails)}::jsonb AND name = ${current.name}
        AND state IS NOT DISTINCT FROM ${current.state} AND district IS NOT DISTINCT FROM ${current.district}
        AND categories = ${current.categories}::text[]))
    RETURNING id, email, name, state, district, categories, email_verified_at, details,
      google_subject IS NOT NULL AS google_linked,
      EXISTS (SELECT 1 FROM public.profile_photos p WHERE p.account_id = app_accounts.id) AS has_profile_photo
  `;
  if (!account) return res.status(409).json({ error: 'profile_changed' });
  res.json({ account: current.profile_owner_id ? profileAccount(account, owner) : exposeAccessPolicy({ ...account, admin: isAdmin(account), shared_device: owner.shared_device }) });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.status === 400 || error.status === 413) return res.status(error.status).json({ error: 'invalid_request' });
  console.error('Account API error:', error?.message ?? 'unknown', error?.code ?? '');
  res.status(503).json({ error: 'unavailable' });
});

export default app;
