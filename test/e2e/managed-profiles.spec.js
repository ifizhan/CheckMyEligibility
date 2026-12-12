import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { connectDatabase } from '../../db/neon.mjs';

test('one sign-in switches between isolated libraries and rejects other accounts', async ({ page, playwright, baseURL }) => {
  const ownerEmail = `profiles-${randomUUID()}@example.invalid`;
  const outsiderEmail = `profiles-${randomUUID()}@example.invalid`;
  const password = 'PlaywrightTest!2026';
  const outsider = await playwright.request.newContext({ baseURL });
  const register = (request, email) => request.post('/api/account', {
    data: { action: 'register', name: 'Account owner', email, password, confirmPassword: password, consent: true }
  });
  const profile = (name, categories, details) => ({
    name, categories, state: 'Karnataka', district: 'Dakshina Kannada',
    details: { preferredLanguage: 'en', country: 'India', dateOfBirth: '1997-05-10', gender: 'Prefer not to disclose', mobile: '9876543210', ...details }
  });
  try {
    const registration = await register(page.request, ownerEmail);
    expect(registration.status()).toBe(201);
    const { account: owner } = await registration.json();
    const ready = await page.request.put('/api/account', { data: profile('Account owner', ['student'], {
      occupationTypes: 'college-student', educationLevel: 'Undergraduate'
    }) });
    expect(ready.ok()).toBe(true);
    await page.goto('/#home');
    await page.getByRole('button', { name: 'Add a profile' }).click();
    const dialog = page.getByRole('dialog', { name: 'Add a profile' });
    await dialog.getByLabel('Name', { exact: true }).fill('Family member');
    await dialog.getByRole('checkbox').check();
    await dialog.getByRole('button', { name: 'Create profile' }).click();
    await expect(page.locator('#active-person')).not.toHaveValue(owner.id);
    const member = await page.locator('#active-person').inputValue();
    expect(member).toMatch(/^[0-9a-f-]{36}$/);
    const memberDocuments = await page.request.get('/api/documents?profile_id=' + encodeURIComponent(member));
    expect(memberDocuments.ok()).toBe(true);
    expect((await memberDocuments.json()).documents).toEqual([]);
    const scope = new URLSearchParams({ profile_id: member });
    const saved = await page.request.put('/api/account?' + scope, { data: profile('Family member', ['farmer'], {
      occupationTypes: 'farmer', farmerType: 'Landowning Farmer'
    }) });
    expect(saved.ok()).toBe(true);
    const tracked = await page.request.put('/api/account?' + scope, {
      data: { action: 'start-tracking', slug: 'pm-kisan', checklist: {} }
    });
    expect(tracked.ok()).toBe(true);
    await page.reload();
    await expect(page.locator('#active-person')).toHaveValue(member);
    const libraryForMember = await page.request.get('/api/account?view=library&' + scope);
    expect((await libraryForMember.json()).entries).toEqual([expect.objectContaining({ slug: 'pm-kisan', status: 'preparing' })]);
    const libraryForOwner = await page.request.get('/api/account?view=library');
    expect((await libraryForOwner.json()).entries).toEqual([]);
    await page.goto('/#library/applications');
    await expect(page.locator('#catalog-results h3')).toContainText('PM-KISAN');
    await page.locator('#active-person').selectOption(owner.id);
    await expect(page.locator('#greeting')).toHaveText('Welcome, Account owner');
    await page.reload();
    await expect(page.locator('#active-person')).toHaveValue(owner.id);

    expect((await register(outsider, outsiderEmail)).status()).toBe(201);
    expect((await outsider.get('/api/account?view=library&' + scope)).status()).toBe(404);
    expect((await outsider.get('/api/account?view=export&' + scope)).status()).toBe(404);
    expect((await outsider.put('/api/account?' + scope, { data: { action: 'save', slug: 'pm-kisan' } })).status()).toBe(401);
    expect((await outsider.post('/api/eligibility?' + scope, { data: { mode: 'all' } })).status()).toBe(401);
  } finally {
    await outsider.dispose();
    await connectDatabase()`DELETE FROM public.app_accounts WHERE email IN (${ownerEmail}, ${outsiderEmail})`;
  }
});
