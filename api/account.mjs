import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { connectDatabase } from '../db/neon.mjs';
import { documents } from '../src/documents.js';
import { guideAnswer } from '../integrations/guide-answer.mjs';
import { consumeEmailToken, emailConfigured, sendAccountEmail } from '../integrations/account-email.mjs';

const derive = promisify(scrypt);
const app = express();
const isProduction = process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
const cookieName = isProduction ? '__Host-cme_session' : 'cme_session';
const cookie = { httpOnly: true, secure: isProduction, sameSite: 'lax', path: '/' };
const duration = 7 * 86400_000;
const categories = new Set(['student', 'farmer', 'woman', 'senior', 'disability', 'entrepreneur', 'unemployed', 'citizen']);
const dummyHash = '0'.repeat(32) + ':' + '0'.repeat(128);
const hashToken = token => createHash('sha256').update(token).digest('hex');
const isAdmin = account => Boolean(account && process.env.ADMIN_ACCOUNT_ID === account.id);

function validDate(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= '2000-01-01' &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

async function passwordHash(password, salt) {
  const digest = await derive(password, salt, 64, { N: 32768, maxmem: 64 * 1024 * 1024 });
  return digest.toString('hex');
}

function sessionHash(req) {
  const token = req.headers.cookie?.split(';').map(part => part.trim()).find(part => part.startsWith(cookieName + '='))?.slice(cookieName.length + 1);
  return /^[a-f0-9]{64}$/.test(token ?? '') ? hashToken(token) : null;
}

async function readAccount(req) {
  const token = sessionHash(req);
  if (!token) return null;
  const sql = connectDatabase();
  const [account] = await sql`
    SELECT a.id, a.email, a.name, a.categories, a.state, a.district, a.email_verified_at
    FROM public.app_sessions s JOIN public.app_accounts a ON a.id = s.account_id
    WHERE s.token_hash = ${token} AND s.expires_at > now()
  `;
  return account ?? null;
}

async function startSession(res, accountId) {
  const token = randomBytes(32).toString('hex');
  const sql = connectDatabase();
  await sql`
    INSERT INTO public.app_sessions (token_hash, account_id, expires_at)
    VALUES (${hashToken(token)}, ${accountId}, ${new Date(Date.now() + duration).toISOString()})
  `;
  res.cookie(cookieName, token, { ...cookie, maxAge: duration });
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
app.use(express.json({ limit: '4kb' }));

const limit = rateLimit({ windowMs: 15 * 60_000, limit: 25, standardHeaders: 'draft-8', legacyHeaders: false,
  message: { error: 'try_later' } });

app.get(['/api/account', '/'], async (req, res) => {
  const account = await readAccount(req);
  if (req.query.view === 'admin') {
    if (!isAdmin(account)) return res.status(403).json({ error: 'sign_in_required' });
    const opportunities = await connectDatabase()`
      SELECT slug, title, published, deadline::text, last_verified_on::text
      FROM public.opportunities ORDER BY title LIMIT 200
    `;
    return res.json({ opportunities });
  }
  if (req.query.view === 'guide') {
    return res.json({ enabled: Boolean(account && process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL) });
  }
  if (req.query.view !== 'library') return res.json({ account: account ? { ...account, admin: isAdmin(account) } : null });
  if (!account) return res.status(401).json({ error: 'sign_in_required' });
  const entries = await connectDatabase()`
    SELECT s.slug, s.status, s.documents, s.reminder_on::text, o.title, o.provider,
           o.summary, o.kind, o.source_url, o.deadline::text, o.last_verified_on::text
    FROM public.saved_opportunities s JOIN public.opportunities o ON o.slug = s.slug
    WHERE s.account_id = ${account.id} AND o.published AND o.last_verified_on <= CURRENT_DATE
    ORDER BY o.deadline NULLS LAST, o.title
  `;
  res.json({ entries });
});

async function updateLibrary(req, res) {
  const account = await readAccount(req);
  if (!account) return res.status(401).json({ error: 'sign_in_required' });
  const { action, slug, status, document: documentId, ready, reminder } = req.body;
  if (typeof slug !== 'string' || !/^[a-z0-9-]{1,100}$/.test(slug) ||
      (action === 'track' && !['saved', 'preparing', 'submitted', 'closed'].includes(status))) {
    return res.status(400).json({ error: 'invalid_request' });
  }
  const sql = connectDatabase();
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
    await sql`
      UPDATE public.saved_opportunities SET reminder_on = ${reminder}::date
      WHERE account_id = ${account.id} AND slug = ${slug}
    `;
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
      UPDATE public.saved_opportunities SET status = ${status}
      WHERE account_id = ${account.id} AND slug = ${slug}
    `;
  }
  res.json({ updated: true });
}

app.post(['/api/account', '/'], limit, async (req, res) => {
  const { action, email: rawEmail, password, name: rawName, confirmPassword } = req.body ?? {};
  if (action === 'forgot-password' || action === 'send-verification') {
    if (!emailConfigured()) return res.status(503).json({ error: 'email_unavailable' });
    if (action === 'send-verification') {
      const account = await readAccount(req);
      if (!account) return res.status(401).json({ error: 'sign_in_required' });
      if (!account.email_verified_at) await sendAccountEmail(account, 'verify');
    } else {
      const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ error: 'invalid_request' });
      }
      const [account] = await connectDatabase()`SELECT id, email FROM public.app_accounts WHERE email = ${email} AND email_verified_at IS NOT NULL`;
      if (account) await sendAccountEmail(account, 'reset').catch(() => {});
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
  if (action === 'guide') {
    if (!await readAccount(req)) return res.status(401).json({ error: 'sign_in_required' });
    const { question, language } = req.body;
    if (typeof question !== 'string' || !question.trim() || question.length > 300 || !['en', 'kn'].includes(language)) {
      return res.status(400).json({ error: 'invalid_request' });
    }
    return res.json(await guideAnswer(question, language));
  }
  if (action === 'logout') {
    const token = sessionHash(req);
    if (token) await connectDatabase()`DELETE FROM public.app_sessions WHERE token_hash = ${token}`;
    res.clearCookie(cookieName, cookie);
    return res.json({ account: null });
  }
  const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : '';
  if (!['register', 'login', 'delete'].includes(action) || typeof password !== 'string' || password.length > 128 ||
      (action !== 'delete' && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))) {
    return res.status(400).json({ error: 'invalid_request' });
  }
  const sql = connectDatabase();
  if (action === 'register') {
    const name = typeof rawName === 'string' ? rawName.trim() : '';
    if (!name || name.length > 100 || password.length < 12 || password !== confirmPassword) {
      return res.status(400).json({ error: 'invalid_registration' });
    }
    const salt = randomBytes(16).toString('hex');
    const [account] = await sql`
      INSERT INTO public.app_accounts (id, email, name, password_hash)
      VALUES (${randomUUID()}, ${email}, ${name}, ${salt + ':' + await passwordHash(password, salt)})
      ON CONFLICT (email) DO NOTHING
      RETURNING id, email, name, categories, state, district, email_verified_at
    `;
    if (!account) return res.status(409).json({ error: 'registration_failed' });
    await startSession(res, account.id);
    return res.status(201).json({ account });
  }
  const current = action === 'delete' ? await readAccount(req) : null;
  if (action === 'delete' && !current) return res.status(401).json({ error: 'sign_in_required' });
  const [account] = await sql`
    SELECT id, email, name, categories, state, district, email_verified_at, password_hash FROM public.app_accounts
    WHERE CASE WHEN ${action} = 'delete' THEN id = ${current?.id ?? null}::uuid ELSE email = ${email} END
  `;
  const [salt, stored] = (account?.password_hash ?? dummyHash).split(':');
  const digest = await passwordHash(password, salt);
  const matches = timingSafeEqual(Buffer.from(digest, 'hex'), Buffer.from(stored, 'hex'));
  if (!account || !matches) return res.status(401).json({ error: 'invalid_credentials' });
  if (action === 'delete') {
    await sql`DELETE FROM public.app_accounts WHERE id = ${account.id}`;
    res.clearCookie(cookieName, cookie);
    return res.json({ account: null });
  }
  delete account.password_hash;
  await startSession(res, account.id);
  res.json({ account: { ...account, admin: isAdmin(account) } });
});

app.put(['/api/account', '/'], async (req, res) => {
  if (['save', 'remove', 'track', 'document', 'reminder'].includes(req.body?.action)) return updateLibrary(req, res);
  const current = await readAccount(req);
  if (!current) return res.status(401).json({ error: 'sign_in_required' });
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
  const { name, state, district, categories: selected } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() || name.length > 100 ||
      typeof state !== 'string' || state.length > 80 || typeof district !== 'string' || district.length > 80 ||
      !Array.isArray(selected) || selected.length > categories.size || !selected.every(category => categories.has(category))) {
    return res.status(400).json({ error: 'invalid_request' });
  }
  const [account] = await connectDatabase()`
    UPDATE public.app_accounts SET name = ${name.trim()}, state = ${state.trim()}, district = ${district.trim()},
      categories = ${[...new Set(selected)]}
    WHERE id = ${current.id} RETURNING id, email, name, state, district, categories, email_verified_at
  `;
  res.json({ account: account ? { ...account, admin: isAdmin(account) } : null });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.status === 400 || error.status === 413) return res.status(error.status).json({ error: 'invalid_request' });
  res.status(503).json({ error: 'unavailable' });
});

export default app;
