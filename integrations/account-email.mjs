import { createHash, randomBytes } from 'node:crypto';
import { connectDatabase } from '../db/neon.mjs';

export const emailTokenHash = token => createHash('sha256').update(token).digest('hex');

export function accountEmailIssue(environment = process.env) {
  const origin = URL.parse(environment.APP_URL ?? '');
  const from = environment.RESEND_FROM?.trim() ?? '';
  const address = from.match(/<([^<>]+)>$/)?.[1] ?? from;
  if (!environment.RESEND_API_KEY?.trim() || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(address) ||
      !origin || origin.username || origin.password ||
      !(origin.protocol === 'https:' || (origin.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(origin.hostname)))) {
    return 'email_unavailable';
  }
  if (address.toLowerCase().endsWith('@resend.dev')) return 'email_test_sender';
  return null;
}

export async function sendAccountEmail(account, purpose) {
  if (accountEmailIssue()) throw new Error('Email delivery is not configured');
  const token = randomBytes(32).toString('hex');
  const hash = emailTokenHash(token);
  const sql = connectDatabase();
  const lifetime = purpose === 'verify' ? 24 * 60 : 30;
  await sql`
    INSERT INTO public.account_email_tokens (account_id, purpose, token_hash, expires_at)
    VALUES (${account.id}, ${purpose}, ${hash}, now() + make_interval(mins => ${lifetime}::integer))
    ON CONFLICT (account_id, purpose) DO UPDATE
    SET token_hash = EXCLUDED.token_hash, expires_at = EXCLUDED.expires_at
  `;
  const route = purpose === 'verify' ? 'verify-email' : 'reset-password';
  const link = new URL('/#' + route + '/' + token, process.env.APP_URL);
  const subject = purpose === 'verify' ? 'Verify your Check My Eligibility email' : 'Reset your Check My Eligibility password';
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
    headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.RESEND_FROM, to: [account.email], subject,
      text: subject + '\n\n' + link.href + '\n\nThis link expires in ' + lifetime + ' minutes. If you did not request it, you can ignore this email.' })
  });
  if (!response.ok) {
    await connectDatabase()`DELETE FROM public.account_email_tokens WHERE token_hash = ${hash}`;
    // Keep provider status in server logs without recording addresses or reset links.
    throw Object.assign(new Error('Email provider rejected the request'), { providerStatus: response.status });
  }
}

export async function consumeEmailToken(token, purpose, passwordHash) {
  const sql = connectDatabase();
  const hash = emailTokenHash(token);
  if (purpose === 'verify') {
    const [updated] = await sql`
      WITH consumed AS (
        DELETE FROM public.account_email_tokens WHERE token_hash = ${hash} AND purpose = 'verify' AND expires_at > now()
        RETURNING account_id
      )
      UPDATE public.app_accounts a SET email_verified_at = now()
      FROM consumed WHERE a.id = consumed.account_id RETURNING a.id
    `;
    return Boolean(updated);
  }
  const [updated] = await sql`
    WITH consumed AS (
      DELETE FROM public.account_email_tokens WHERE token_hash = ${hash} AND purpose = 'reset' AND expires_at > now()
      RETURNING account_id
    ), changed AS (
      UPDATE public.app_accounts a SET password_hash = ${passwordHash}
      FROM consumed WHERE a.id = consumed.account_id RETURNING a.id
    ), revoked AS (
      DELETE FROM public.app_sessions s USING changed WHERE s.account_id = changed.id
    )
    SELECT id FROM changed
  `;
  return Boolean(updated);
}
