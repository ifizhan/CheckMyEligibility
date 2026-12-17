import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { connectDatabase } from '../../db/neon.mjs';
import { localCalendarDate } from '../../src/profile-fields.js';

test('a managed newborn can save a profile without a personal mobile or education details', async ({ page }) => {
  const email = 'newborn-' + randomUUID() + '@example.invalid';
  const password = 'NewbornProfile!2026';
  const account = '/api/account';
  try {
    const signup = await page.request.post(account, { data: {
      action: 'register', name: 'Test guardian', email, password, confirmPassword: password, consent: true
    } });
    expect(signup.status()).toBe(201);
    const created = await page.request.put(account, { data: { action: 'create-profile', name: 'Test newborn', consent: true } });
    expect(created.status()).toBe(201);
    const { account: child } = await created.json();
    const scope = '?profile_id=' + child.id;
    const profile = { name: 'Test newborn', state: 'Karnataka', district: 'Dakshina Kannada', categories: ['citizen'], details: {
      dateOfBirth: localCalendarDate(), country: 'India', gender: 'Prefer not to disclose', preferredLanguage: 'en',
      occupationTypes: 'infant', studyStatus: 'never', guardianRelationship: 'parent', birthCertificate: 'yes'
    } };
    const invalid = await page.request.put(account + scope, { data: {
      ...profile, details: { ...profile.details, studyStatus: 'current', educationLevel: 'Undergraduate', educationReview: 'yes' }
    } });
    expect(invalid.status()).toBe(400);
    expect((await invalid.json()).error).toBe('age_education_mismatch');
    const draft = await page.request.put(account + scope, { data: { action: 'profile-draft', ...profile } });
    expect(draft.status()).toBe(200);
    const unfinished = await page.request.post('/api/eligibility' + scope, { data: { mode: 'all' } });
    expect(unfinished.status()).toBe(409);
    await page.addInitScript(id => sessionStorage.setItem('cme-active-person', id), child.id);
    await page.goto('/#profile');
    await page.locator('#edit-profile').click();
    await expect(page.locator('#profile-age')).toHaveText('0 days');
    await expect(page.getByLabel('Parent or guardian mobile number (optional)')).toBeEmpty();
    await expect(page.getByLabel('Birth certificate available?')).toHaveValue('yes');
    await expect(page.locator('.profile-education')).toBeHidden();
    await expect(page.locator('[name=occupationChoice][value=farmer]')).toBeHidden();
    await page.locator('[data-certificate-field=birthCertificate] summary').click();
    await expect(page.getByRole('link', { name: 'Select from My Documents', exact: true }).first()).toBeVisible();
    await page.getByRole('button', { name: 'Upload later' }).first().click();
    await page.locator('#complete-profile').click();
    await expect(page.locator('#profile-view')).toBeVisible();
    const done = await page.request.post('/api/eligibility' + scope, { data: { mode: 'all' } });
    expect(done.status()).toBe(200);
    expect((await done.json()).results.some(record => record.kind === 'scholarship')).toBe(false);
  } finally {
    await connectDatabase()`DELETE FROM public.app_accounts WHERE email = ${email}`;
  }
});
