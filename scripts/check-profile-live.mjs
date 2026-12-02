import { randomUUID } from 'node:crypto';
import { createCanvas } from '@napi-rs/canvas';
import { connectDatabase } from '../db/neon.mjs';

const base = process.env.PROFILE_TEST_URL || 'http://127.0.0.1:5173';
const email = `profile-test-${randomUUID()}@example.invalid`;
const password = 'ProfileTest!2026';
let accountId;

try {
  const created = await fetch(base + '/api/account', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'register', name: 'Profile Test', email, password,
      confirmPassword: password, consent: true })
  });
  if (created.status !== 201) throw new Error('Registration failed with HTTP ' + created.status);
  const payload = await created.json();
  accountId = payload.account.id;
  const cookie = created.headers.get('set-cookie')?.split(';')[0];
  if (!cookie) throw new Error('Session cookie missing');
  const sql = connectDatabase();
  await sql`UPDATE public.app_accounts SET email_verified_at = now() WHERE id = ${accountId}`;

  const saved = await fetch(base + '/api/account', {
    method: 'PUT', headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ name: 'Profile Test Updated', state: 'Karnataka', district: 'Dakshina Kannada',
      categories: ['student', 'farmer', 'construction-worker'], details: {
        dateOfBirth: '2004-05-12', gender: 'Prefer not to disclose', mobile: '+919876543210',
        preferredLanguage: 'en', occupationTypes: 'college-student|farmer|construction-worker', country: 'India', domicileState: 'Karnataka',
        pinCode: '575001', residenceType: 'Urban', educationLevel: 'Undergraduate', degree: 'B.Tech.',
        specialization: 'Computer Science and Engineering', institution: 'Institution not listed',
        institutionStatus: 'not-listed-manual', yearOfStudy: '2', farmerType: 'Agricultural worker',
        landOwnership: 'None', workType: 'Construction', employmentOrganization: 'Unorganized',
        emailReminders: 'yes', pushNotifications: 'no', localReminders: 'yes', preferredTheme: 'system'
      } })
  });
  if (!saved.ok) throw new Error('Profile save failed with HTTP ' + saved.status + ': ' + await saved.text());
  const loaded = await fetch(base + '/api/account', { headers: { Cookie: cookie } });
  const account = (await loaded.json()).account;
  if (account.name !== 'Profile Test Updated' || account.details.degree !== 'B.Tech.' ||
      !account.categories.includes('construction-worker')) throw new Error('Persisted profile did not match');
  const canvas = createCanvas(128, 128);
  const context = canvas.getContext('2d');
  context.fillStyle = '#416B85'; context.fillRect(0, 0, 128, 128);
  const uploaded = await fetch(base + '/api/profile-photo', {
    method: 'POST', headers: { Cookie: cookie, Origin: base, 'Content-Type': 'image/png' }, body: canvas.toBuffer('image/png')
  });
  if (uploaded.status !== 201) throw new Error('Profile photo upload failed with HTTP ' + uploaded.status + ': ' + await uploaded.text());
  const photo = await fetch(base + '/api/profile-photo', { headers: { Cookie: cookie } });
  if (!photo.ok || photo.headers.get('content-type') !== 'image/png' || (await photo.arrayBuffer()).byteLength < 100) {
    throw new Error('Profile photo download failed');
  }
  const removed = await fetch(base + '/api/profile-photo', { method: 'DELETE', headers: { Cookie: cookie, Origin: base } });
  if (removed.status !== 204) throw new Error('Profile photo removal failed');
  console.log(JSON.stringify({ persisted: true, photoLifecycle: true, categories: account.categories.length,
    state: account.state, district: account.district }));
} finally {
  if (accountId) await connectDatabase()`DELETE FROM public.app_accounts WHERE id = ${accountId}`;
}
