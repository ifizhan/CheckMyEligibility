import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));
const random = () => randomBytes(32).toString('base64url');
const matches = (a, b) => typeof a === 'string' && typeof b === 'string' && a.length === b.length &&
  Buffer.byteLength(a) === Buffer.byteLength(b) && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export function googleConfigured() {
  const redirect = URL.parse(process.env.GOOGLE_REDIRECT_URI ?? '');
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && redirect &&
    redirect.pathname === '/api/account' && !redirect.search && !redirect.hash &&
    (redirect.protocol === 'https:' || (redirect.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(redirect.hostname))));
}

export function beginGoogle(intent, accountId) {
  const attempt = { state: random(), nonce: random(), verifier: random(), intent, accountId };
  const destination = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  destination.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID, redirect_uri: process.env.GOOGLE_REDIRECT_URI,
    scope: 'openid email profile', response_type: 'code', state: attempt.state, nonce: attempt.nonce,
    code_challenge_method: 'S256', code_challenge: createHash('sha256').update(attempt.verifier).digest('base64url'),
    prompt: 'select_account'
  });
  return { attempt: Buffer.from(JSON.stringify(attempt)).toString('base64url'), destination };
}

export async function finishGoogle(query, encoded) {
  if (typeof encoded !== 'string' || encoded.length > 768 || typeof query.code !== 'string') throw new Error('Invalid callback');
  const attempt = JSON.parse(Buffer.from(encoded, 'base64url').toString());
  if (!matches(attempt.state, query.state) || typeof attempt.verifier !== 'string') throw new Error('Invalid state');
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
    body: new URLSearchParams({
      code: query.code, client_id: process.env.GOOGLE_CLIENT_ID, client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI, grant_type: 'authorization_code', code_verifier: attempt.verifier
    })
  });
  if (!response.ok) throw new Error('Token exchange failed');
  const { id_token: token } = await response.json();
  const { payload } = await jwtVerify(token, keys, {
    issuer: ['https://accounts.google.com', 'accounts.google.com'], audience: process.env.GOOGLE_CLIENT_ID,
    requiredClaims: ['exp', 'iat', 'sub', 'nonce'], algorithms: ['RS256']
  });
  if (!matches(payload.nonce, attempt.nonce) || payload.email_verified !== true ||
      typeof payload.email !== 'string' || payload.email.length > 254) throw new Error('Unverified identity');
  const email = payload.email.trim().toLowerCase();
  const domain = email.split('@')[1];
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      (domain !== 'gmail.com' && (typeof payload.hd !== 'string' || payload.hd.toLowerCase() !== domain))) {
    throw new Error('Google is not authoritative for this address');
  }
  return { subject: payload.sub, email,
    name: (typeof payload.name === 'string' && payload.name.trim().slice(0, 100)) || 'Google user',
    intent: attempt.intent, accountId: attempt.accountId };
}
