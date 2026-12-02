import { randomUUID } from 'node:crypto';
import { connectDatabase } from '../db/neon.mjs';

const base = process.env.ACCOUNT_TEST_URL || 'http://127.0.0.1:5173';
const email = `optional-verification-${randomUUID()}@example.invalid`;
const password = 'OptionalAccess!2026';
let accountId;

async function request(path, method = 'GET', body, cookie) {
  const response = await fetch(base + path, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  const payload = response.status === 204 ? null : await response.json();
  return { response, payload, cookie: response.headers.get('set-cookie')?.split(';')[0] };
}

try {
  const created = await request('/api/account', 'POST', {
    action: 'register', name: 'Optional Verification Test', email, password, confirmPassword: password, consent: true
  });
  if (created.response.status !== 201 || created.payload.account.email_verified_at !== null ||
      created.payload.account.requires_email_verification !== false) throw new Error('Optional registration policy failed');
  accountId = created.payload.account.id;

  const profile = await request('/api/account', 'PUT', {
    name: 'Optional Verification Test', state: 'Karnataka', district: 'Dakshina Kannada', categories: ['student'],
    details: { dateOfBirth: '2005-05-12', preferredLanguage: 'en', occupationTypes: 'college-student', country: 'India', domicileState: 'Karnataka', residenceType: 'Urban',
      educationLevel: 'Undergraduate degree', degree: 'B.Tech', yearOfStudy: '1', annualIncome: '300000' }
  }, created.cookie);
  if (!profile.response.ok || profile.payload.account.email_verified_at !== null) throw new Error('Unverified profile save failed');

  const eligibility = await request('/api/eligibility', 'POST', {
    mode: 'scholarship', answers: { boardTop80: 'yes', recognizedInstitution: 'yes', receivesOtherScholarship: 'no' }
  }, created.cookie);
  if (!eligibility.response.ok || !eligibility.payload.results.some(item => item.slug === 'pm-usp-csss')) {
    throw new Error('Unverified eligibility flow failed');
  }

  const saved = await request('/api/account', 'PUT', { action: 'save', slug: 'pm-usp-csss' }, created.cookie);
  const library = await request('/api/account?view=library', 'GET', undefined, created.cookie);
  if (!saved.response.ok || !library.payload.entries.some(item => item.slug === 'pm-usp-csss')) throw new Error('Unverified library flow failed');

  const logout = await request('/api/account', 'POST', { action: 'logout' }, created.cookie);
  if (!logout.response.ok) throw new Error('Logout failed');
  const login = await request('/api/account', 'POST', { action: 'login', email, password, remember: false });
  if (!login.response.ok || login.payload.account?.requires_email_verification !== false) {
    throw new Error('Second sign-in failed: ' + login.response.status + ' ' + JSON.stringify(login.payload));
  }

  const removed = await request('/api/account', 'POST', { action: 'delete', password }, login.cookie);
  if (!removed.response.ok || removed.payload.account !== null) throw new Error('Test account cleanup failed');
  accountId = null;
  console.log(JSON.stringify({ registered: true, emailVerified: false, profile: true, eligibility: true, library: true, secondSignIn: true }));
} finally {
  if (accountId) await connectDatabase()`DELETE FROM public.app_accounts WHERE id = ${accountId}`;
}
