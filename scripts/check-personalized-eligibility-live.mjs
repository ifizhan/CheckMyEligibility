import { randomUUID } from 'node:crypto';
import { connectDatabase } from '../db/neon.mjs';

const base = process.env.ELIGIBILITY_TEST_URL || 'http://127.0.0.1:5173';
const password = 'EligibilityTest!2026';
const accounts = [];

async function createProfile(name, categories, details) {
  const email = `eligibility-${randomUUID()}@example.invalid`;
  const created = await fetch(base + '/api/account', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'register', name, email, password, confirmPassword: password, consent: true }) });
  if (created.status !== 201) throw new Error('Registration failed: ' + created.status);
  const payload = await created.json();
  const cookie = created.headers.get('set-cookie')?.split(';')[0];
  accounts.push(payload.account.id);
  await connectDatabase()`UPDATE public.app_accounts SET email_verified_at = now() WHERE id = ${payload.account.id}`;
  const saved = await fetch(base + '/api/account', { method: 'PUT', headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ name, state: 'Karnataka', district: 'Dakshina Kannada', categories, details }) });
  if (!saved.ok) throw new Error('Profile save failed: ' + saved.status + ' ' + await saved.text());
  return cookie;
}

async function check(cookie, mode, answers) {
  const response = await fetch(base + '/api/eligibility', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: cookie }, body: JSON.stringify({ mode, answers }) });
  if (!response.ok) throw new Error('Eligibility check failed: ' + response.status + ' ' + await response.text());
  return response.json();
}

try {
  const student = await createProfile('Student Eligibility Test', ['student', 'low-income'], {
    dateOfBirth: '2005-05-12', preferredLanguage: 'en', occupationTypes: 'college-student', country: 'India', domicileState: 'Karnataka', residenceType: 'Urban',
    educationLevel: 'Undergraduate degree', degree: 'B.Tech', yearOfStudy: '1', annualIncome: '300000'
  });
  const farmer = await createProfile('Farmer Eligibility Test', ['farmer'], {
    dateOfBirth: '1988-05-12', preferredLanguage: 'en', occupationTypes: 'farmer', country: 'India', domicileState: 'Karnataka', residenceType: 'Rural', farmerType: 'Landowning Farmer', landOwnership: 'Owner'
  });
  const studentResult = await check(student, 'scholarship', { boardTop80: 'yes', recognizedInstitution: 'yes', receivesOtherScholarship: 'no' });
  const farmerResult = await check(farmer, 'scheme', { pmKisanExcluded: 'no' });
  const pmUsp = studentResult.results.find(item => item.slug === 'pm-usp-csss');
  const pmKisan = farmerResult.results.find(item => item.slug === 'pm-kisan');
  if (pmUsp?.eligibility_status !== 'meets' || pmKisan?.eligibility_status !== 'meets') throw new Error('Expected deterministic matches were not returned');
  if (studentResult.results.some(item => item.slug === 'pm-kisan') || farmerResult.results.some(item => item.slug === 'pm-usp-csss')) throw new Error('Profile isolation failed');
  console.log(JSON.stringify({ studentMatch: pmUsp.slug, studentAvailability: pmUsp.availability,
    farmerMatch: pmKisan.slug, farmerAvailability: pmKisan.availability, differentProfiles: true }));
} finally {
  if (accounts.length) await connectDatabase()`DELETE FROM public.app_accounts WHERE id = ANY(${accounts}::uuid[])`;
}
