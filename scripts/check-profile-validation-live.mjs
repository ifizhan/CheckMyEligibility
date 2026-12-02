import { randomUUID } from 'node:crypto';
import { connectDatabase } from '../db/neon.mjs';

const base = process.env.PROFILE_TEST_URL || 'http://127.0.0.1:5173';
const password = 'ValidationTest!2026';
const email = `profile-validation-${randomUUID()}@example.invalid`;
let accountId;

async function save(cookie, details, categories = ['student']) {
  return fetch(base + '/api/account', { method: 'PUT', headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ name: 'Validation Test', state: 'Karnataka', district: 'Dakshina Kannada', categories, details }) });
}

try {
  const created = await fetch(base + '/api/account', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'register', name: 'Validation Test', email, password, confirmPassword: password, consent: true }) });
  if (created.status !== 201) throw new Error('Registration failed: ' + created.status);
  const payload = await created.json(); accountId = payload.account.id;
  const cookie = created.headers.get('set-cookie')?.split(';')[0];
  const draft = await fetch(base + '/api/account', { method: 'PUT', headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ action: 'profile-draft', name: '', state: '', district: '', categories: [], details: { preferredLanguage: 'kn' } }) });
  if (!draft.ok || (await draft.json()).account.details.preferredLanguage !== 'kn') throw new Error('Incomplete draft did not save');
  const shared = { preferredLanguage: 'en', occupationTypes: 'school-student', country: 'India', educationLevel: 'Secondary education' };
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
  const invalidDate = await save(cookie, { ...shared, dateOfBirth: today });
  const invalidPayload = await invalidDate.json();
  if (invalidDate.status !== 400 || invalidPayload.error !== 'invalid_date_of_birth' || invalidPayload.field !== 'dateOfBirth') {
    throw new Error('Exact date validation failed: ' + invalidDate.status + ' ' + JSON.stringify(invalidPayload));
  }
  const missing = await save(cookie, { ...shared, dateOfBirth: '2010-05-12', preferredLanguage: '' });
  const missingPayload = await missing.json();
  if (missing.status !== 400 || missingPayload.error !== 'missing_required' || missingPayload.field !== 'preferredLanguage') {
    throw new Error('Required-field validation failed: ' + missing.status + ' ' + JSON.stringify(missingPayload));
  }
  const mismatch = await save(cookie, { ...shared, dateOfBirth: '2015-05-12', occupationTypes: 'farmer', farmerType: 'Landowning Farmer' }, ['farmer']);
  const mismatchPayload = await mismatch.json();
  if (mismatch.status !== 400 || mismatchPayload.error !== 'age_occupation_mismatch') {
    throw new Error('Age-occupation validation failed: ' + mismatch.status + ' ' + JSON.stringify(mismatchPayload));
  }
  const valid = await save(cookie, { ...shared, dateOfBirth: '2010-05-12' });
  if (!valid.ok) throw new Error('Valid student profile rejected: ' + valid.status + ' ' + await valid.text());
  console.log(JSON.stringify({ draftSaved: true, invalidDateRejected: true, missingFieldRejected: true, ageOccupationMismatchRejected: true, validProfileSaved: true }));
} finally {
  if (accountId) await connectDatabase()`DELETE FROM public.app_accounts WHERE id = ${accountId}`;
}
