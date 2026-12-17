import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { once } from 'node:events';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import express from 'express';
import account from '../api/account.mjs';
import documents from '../api/documents.mjs';
import photo from '../api/profile-photo.mjs';
import { connectDatabase } from '../db/neon.mjs';
import { validatePassportPhoto } from '../integrations/passport-photo.mjs';

// Uses real Neon account and document metadata, with a test-only private object store.
// Source images are supplied externally and are never uploaded to cloud storage.
const fixtures = process.env.CME_PHOTO_TEST_FIXTURES;
if (!fixtures) throw new Error('Set CME_PHOTO_TEST_FIXTURES to the source image folder.');
const host = 'cme-vault-fixture.supabase.co';
const objects = new Map();
const nativeFetch = globalThis.fetch;
const users = [];
const password = 'SyntheticCloudVault!2026';
let server;
let base;

before(async () => {
  process.env.SUPABASE_URL = 'https://' + host;
  process.env.SUPABASE_SECRET_KEY = 'sb_secret_test_fixture';
  process.env.SUPABASE_STORAGE_BUCKET = 'private-fixture';
  globalThis.fetch = async (target, options) => {
    const url = URL.parse(target);
    if (url?.hostname !== host) return nativeFetch(target, options);
    assert.equal(options.headers.apikey, 'sb_secret_test_fixture');
    const { pathname } = url;
    if (pathname === '/storage/v1/bucket/private-fixture') return Response.json({ public: false });
    if (options.method === 'DELETE') {
      for (const key of JSON.parse(options.body).prefixes) objects.delete(key);
      return Response.json([]);
    }
    const key = pathname.slice(pathname.indexOf('private-fixture/') + 'private-fixture/'.length);
    if (options.method === 'POST') {
      assert.ok(!objects.has(key));
      objects.set(key, Buffer.from(options.body));
      return Response.json({});
    }
    return objects.has(key) ? new Response(objects.get(key)) : new Response(null, { status: 404 });
  };
  const app = express();
  app.use('/api/account', account);
  app.use('/api/documents', documents);
  app.use('/api/profile-photo', photo);
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  globalThis.fetch = nativeFetch;
  if (server) await new Promise(resolve => server.close(resolve));
  if (users.length) await connectDatabase()`DELETE FROM public.app_accounts WHERE email = ANY(${users}::text[])`;
});

const token = response => response.headers.get('set-cookie').split(';')[0];
function request(path, cookie, method = 'GET', body, headers = {}) {
  const raw = Buffer.isBuffer(body);
  return fetch(base + path, { method, headers: { Origin: base, ...(cookie ? { Cookie: cookie } : {}),
    ...(!raw && body ? { 'Content-Type': 'application/json' } : {}), ...headers },
  body: raw ? body : body ? JSON.stringify(body) : undefined });
}
async function register(name) {
  const email = randomUUID() + '@example.invalid';
  users.push(email);
  const response = await request('/api/account', null, 'POST', { action: 'register', name, email, password,
    confirmPassword: password, consent: true });
  assert.equal(response.status, 201);
  return { ...(await response.json()).account, cookie: token(response), email };
}
const accountPath = '/api/account';
const vaultPath = '/api/documents';
const photoPath = '/api/profile-photo';
const scope = (path, profile) => path + (path.includes('?') ? '&' : '?') + 'profile_id=' + profile;
const accountDetails = {
  preferredLanguage: 'en', country: 'India', dateOfBirth: '1999-05-10', gender: 'Prefer not to disclose',
  mobile: '9876543210', occupationTypes: 'homemaker'
};
function jpeg(source, crop) {
  const canvas = createCanvas(420, 540);
  canvas.getContext('2d').drawImage(source, ...crop, 0, 0, 420, 540);
  return canvas.toBuffer('image/jpeg', 90);
}

function incomePdf() {
  const content = 'BT /F0 28 Tf 50 730 Td (INCOME CERTIFICATE) Tj 0 -55 Td (Synthetic family income certificate for testing) Tj ET';
  const second = 'BT /F0 28 Tf 50 730 Td (INCOME CERTIFICATE) Tj 0 -55 Td (Second page of the synthetic certificate) Tj ET';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R 6 0 R] /Count 2 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F0 5 0 R >> >> >>',
    '<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 7 0 R /Resources << /Font << /F0 5 0 R >> >> >>',
    '<< /Length ' + second.length + ' >>\nstream\n' + second + '\nendstream'
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = ['0000000000 65535 f \n'];
  for (const [i, object] of objects.entries()) {
    offsets.push(String(pdf.length).padStart(10, '0') + ' 00000 n \n');
    pdf += `${i + 1} 0 obj\n${object}\nendobj\n`;
  }
  const xref = pdf.length;
  pdf += `xref\n0 ${offsets.length}\n${offsets.join('')}trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'ascii');
}

test('profile validation rejects real object images, multiple faces and blank images', async () => {
  for (const file of ['coffee.png', 'chelsea.png', 'fruits.jpg', 'flower.jpg']) {
    const image = await loadImage(join(fixtures, file));
    const result = await validatePassportPhoto(jpeg(image, [0, 0, image.width, image.height]), 'image/jpeg');
    assert.equal(result.error, 'photo_no_face', file);
  }
  const group = createCanvas(420, 540);
  const ctx = group.getContext('2d');
  const portrait = await loadImage(join(fixtures, 'astronaut.png'));
  ctx.drawImage(portrait, 150, 54, 130, 167, 0, 80, 235, 300);
  ctx.drawImage(portrait, 150, 54, 130, 167, 196, 130, 224, 280);
  assert.equal((await validatePassportPhoto(group.toBuffer('image/jpeg'), 'image/jpeg')).error, 'photo_multiple_faces');
  const blank = createCanvas(420, 540).toBuffer('image/png');
  assert.equal((await validatePassportPhoto(blank, 'image/png')).error, 'photo_no_face');
});

test('profile images and screened documents stay independent through account and device changes', async () => {
  const owner = await register('Vault owner');
  const stranger = await register('Another person');
  const creation = await request(accountPath, owner.cookie, 'PUT', { action: 'create-profile', name: 'Family member', consent: true });
  assert.equal(creation.status, 201);
  const { account: member } = await creation.json();
  const save = async (id, name, categories, details) => {
    const response = await request(scope(accountPath, id), owner.cookie, 'PUT', {
      name, categories, state: 'Karnataka', district: 'Dakshina Kannada', details
    });
    assert.equal(response.status, 200, response.ok ? undefined : (await response.json()).error);
  };
  await save(owner.id, owner.name, ['homemaker'], accountDetails);
  await save(member.id, member.name, ['citizen'], {
    ...accountDetails, dateOfBirth: '2014-08-10', occupationTypes: 'school-not-attending'
  });
  const portrait = await loadImage(join(fixtures, 'astronaut.png'));
  const first = jpeg(portrait, [120, 34, 197, 253]);
  const second = jpeg(portrait, [131, 35, 166, 214]);
  const submitPhoto = (id, image, guardian = false) => request(scope(photoPath, id), owner.cookie, 'POST', image, {
    'Content-Type': 'image/jpeg', 'X-Beneficiary-Confirmed': '1', 'X-Guardian-Confirmed': guardian ? '1' : '0'
  });
  assert.equal((await submitPhoto(owner.id, first)).status, 201);
  assert.equal((await submitPhoto(member.id, second)).status, 403);
  assert.equal((await submitPhoto(member.id, second, true)).status, 201);
  const downloadPhoto = async (cookie, id) => {
    const response = await request(scope(photoPath, id), cookie);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('Cache-Control'), /no-store/);
    return Buffer.from(await response.arrayBuffer());
  };
  const ownerImage = await downloadPhoto(owner.cookie, owner.id);
  const memberImage = await downloadPhoto(owner.cookie, member.id);
  assert.notDeepEqual(ownerImage, memberImage);
  assert.equal((await request(scope(photoPath, member.id), stranger.cookie)).status, 401);
  const passport = await request(scope(vaultPath + '?view=access&id=passport-photo', member.id), owner.cookie);
  assert.equal(passport.status, 200);
  const { url: passportUrl } = await passport.json();
  assert.deepEqual(Buffer.from(await (await request(passportUrl, owner.cookie)).arrayBuffer()), memberImage);

  const canvas = createCanvas(1000, 650);
  const context = canvas.getContext('2d');
  context.fillStyle = 'white'; context.fillRect(0, 0, 1000, 650);
  context.fillStyle = 'black'; context.font = '40px sans-serif';
  for (const [index, line] of ['INCOME CERTIFICATE', 'Synthetic test document for application', 'Annual family income certificate', 'Issue date: 06/08/2026',
    'Expiry date: 06/08/2027'].entries()) context.fillText(line, 45, 85 + index * 75);
  const image = canvas.toBuffer('image/png');
  const upload = () => request(vaultPath, owner.cookie, 'POST', image, { 'Content-Type': 'image/png',
    'X-Document-Name': 'Synthetic income certificate', 'X-Document-Category': 'income', 'X-Document-Consent': '1' });
  const uploaded = await upload();
  const { id, suggested, error } = await uploaded.json();
  assert.equal(uploaded.status, 201, error);
  assert.deepEqual(suggested, { issued: '2026-08-06', expires: '2027-08-06' });
  assert.equal((await upload()).status, 409);
  assert.equal((await request(vaultPath + '?id=' + id, owner.cookie)).status, 403);
  assert.equal((await request(scope(vaultPath + '?view=access&id=' + id, member.id), owner.cookie)).status, 404);
  assert.equal((await request(vaultPath + '?view=access&id=' + id, stranger.cookie)).status, 404);
  assert.equal((await request(vaultPath + '?view=select', stranger.cookie, 'POST', { id })).status, 404);

  const share = async (action, target) => request(vaultPath + '?view=' + action, owner.cookie, 'POST', { id, target, consent: true });
  assert.equal((await share('share', stranger.id)).status, 404);
  assert.equal((await share('share', member.id)).status, 200);
  assert.equal((await request(scope(vaultPath + '?view=select', member.id), owner.cookie, 'POST', { id })).status, 200);
  const list = await (await request(scope(vaultPath, member.id), owner.cookie)).json();
  assert.equal(list.selectedCertificates.incomeDocumentId, id);
  assert.ok(list.documents.some(doc => doc.id === id && doc.shared && doc.issue_date === null));
  const permission = await request(scope(vaultPath + '?view=access&preview=1&id=' + id, member.id), owner.cookie);
  assert.equal(permission.status, 200);
  const { url } = await permission.json();
  const preview = await request(url, owner.cookie);
  assert.equal(preview.status, 200);
  assert.equal(preview.headers.get('content-type'), 'image/png');
  assert.equal((await request(url.replace('preview=1', 'preview=0'), owner.cookie)).status, 403);
  assert.equal((await request(url, stranger.cookie)).status, 401);
  assert.equal((await share('unshare', member.id)).status, 200);
  assert.equal((await request(url, owner.cookie)).status, 404);
  const unshared = await (await request(scope(vaultPath, member.id), owner.cookie)).json();
  assert.equal(unshared.selectedCertificates.incomeDocumentId, null);

  const trusted = await request(accountPath, null, 'POST', { action: 'login', email: owner.email, password });
  assert.equal(trusted.status, 200);
  const trustedCookie = token(trusted);
  const shared = await request(accountPath, null, 'POST', { action: 'login', email: owner.email, password, sharedDevice: true, remember: true });
  assert.equal(shared.status, 200);
  assert.doesNotMatch(shared.headers.get('set-cookie'), /Max-Age=/i);
  const sharedCookie = token(shared);
  assert.equal((await request(vaultPath, sharedCookie)).status, 403);
  assert.equal((await request(vaultPath + '?view=unlock', sharedCookie, 'POST', { password: 'wrong' })).status, 403);
  assert.equal((await request(vaultPath + '?view=unlock', sharedCookie, 'POST', { password })).status, 200);
  assert.deepEqual(await downloadPhoto(sharedCookie, owner.id), ownerImage);
  assert.equal((await request(scope(vaultPath, member.id), sharedCookie)).status, 403);
  assert.equal((await request(accountPath, owner.cookie, 'POST', { action: 'logout' })).status, 200);
  assert.equal((await request(passportUrl, owner.cookie)).status, 401);
  assert.deepEqual(await downloadPhoto(trustedCookie, member.id), memberImage);
  const { sessions, failedUnlocks } = await (await request(accountPath + '?view=sessions', trustedCookie)).json();
  assert.equal(failedUnlocks, 1);
  const sharedSession = sessions.find(session => session.shared_device);
  assert.ok(sharedSession);
  await connectDatabase()`UPDATE public.app_sessions SET last_active_at = now() - interval '11 minutes' WHERE session_id = ${sharedSession.id}`;
  assert.equal((await request(vaultPath, sharedCookie)).status, 401);
  assert.equal((await request(accountPath, trustedCookie, 'POST', { action: 'revoke-session', id: sharedSession.id })).status, 200);
  assert.equal((await request(vaultPath + '?id=' + id, trustedCookie, 'DELETE')).status, 204);
  const pdf = incomePdf();
  const pdfUpload = await request(vaultPath, trustedCookie, 'POST', pdf, { 'Content-Type': 'application/pdf',
    'X-Document-Name': 'Synthetic PDF', 'X-Document-Category': 'income', 'X-Document-Consent': '1' });
  const pdfResult = await pdfUpload.json();
  assert.equal(pdfUpload.status, 201, pdfResult.error);
  for (const preview of [0, 1]) {
    const fileRequest = await request(vaultPath + '?view=access&preview=' + preview + '&id=' + pdfResult.id, trustedCookie);
    assert.equal(fileRequest.status, 200);
    const file = await request((await fileRequest.json()).url, trustedCookie);
    assert.equal(file.status, 200);
    assert.equal(file.headers.get('content-type'), preview ? 'image/jpeg' : 'application/pdf');
    if (preview) assert.equal(file.headers.get('x-document-pages'), '2');
    else assert.deepEqual(Buffer.from(await file.arrayBuffer()), pdf);
  }
  const previewPath = vaultPath + '?view=access&preview=1&id=' + pdfResult.id;
  const secondPageLink = await request(previewPath + '&page=2', trustedCookie);
  const { url: secondPageUrl } = await secondPageLink.json();
  const secondPage = await request(secondPageUrl, trustedCookie);
  assert.equal(secondPage.status, 200);
  assert.equal(secondPage.headers.get('x-document-pages'), '2');
  assert.ok(secondPage.headers.get('cache-control').includes('no-store'));
  assert.equal((await request(secondPageUrl.replace('page=2', 'page=1'), trustedCookie)).status, 403);
  const thirdPageLink = await request(previewPath + '&page=3', trustedCookie);
  assert.equal((await request((await thirdPageLink.json()).url, trustedCookie)).status, 404);
  assert.equal((await request(vaultPath + '?id=' + pdfResult.id, trustedCookie, 'DELETE')).status, 204);
  assert.equal((await request(scope(photoPath, owner.id), trustedCookie, 'DELETE')).status, 204);
  assert.equal((await request(scope(photoPath, owner.id), trustedCookie)).status, 404);
  assert.deepEqual(await downloadPhoto(trustedCookie, member.id), memberImage);
});
