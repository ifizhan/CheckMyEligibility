import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { connectDatabase } from '../../db/neon.mjs';

test('Next saves the current page without opening the editor in another tab', async ({ page, context }) => {
  const email = `page-save-${randomUUID()}@example.invalid`;
  const password = 'PageSave-Test!2026';
  try {
    const signup = await page.request.post('/api/account', { data: {
      action: 'register', name: 'Page Save Test', email, password, confirmPassword: password, consent: true
    } });
    expect(signup.ok()).toBeTruthy();
    await page.goto('/#onboarding');
    await page.locator('#start-profile').click();
    await page.getByLabel('Date of birth', { exact: false }).fill('2011-06-15');
    await page.locator('[name=gender]').selectOption('Prefer not to disclose');
    await page.locator('[name=mobile]').fill('9876543210');
    const tab = await context.newPage();
    await tab.goto('/#onboarding');
    await expect(tab.locator('#profile-welcome')).toBeVisible();
    await expect(tab.locator('#profile-form')).toBeHidden();
    const readAccount = async () => (await (await tab.request.get('/api/account')).json()).account;
    expect((await readAccount()).details.dateOfBirth).toBeUndefined();
    await page.route('**/api/account?**', route => route.fulfill({ status: 503, json: { error: 'test_failure' } }), { times: 1 });
    await page.locator('#next-profile-step').click();
    await expect(page.locator('#account-status')).toHaveText('This page could not be saved. Choose Next to retry.');
    await expect(page.locator('[name=mobile]')).toHaveValue('9876543210');
    await expect(page.locator('#address-state')).toBeHidden();
    const saved = page.waitForResponse(response => response.request().method() === 'PUT' &&
      response.request().postDataJSON()?.action === 'profile-step');
    await page.locator('#next-profile-step').click();
    expect((await saved).ok()).toBeTruthy();
    await expect(page.locator('#address-state')).toBeVisible();
    await page.locator('#address-state').fill('Karnataka');
    const stored = await readAccount();
    expect(stored.details.dateOfBirth).toBe('2011-06-15');
    expect(stored.state).toBeFalsy();
    await tab.reload();
    await expect(tab.locator('#profile-welcome')).toBeVisible();
    await tab.locator('#start-profile').click();
    await expect(tab.locator('#address-state')).toHaveValue('');
    await tab.locator('#address-state').fill('Karnataka');
    await tab.locator('#address-district').fill('Dakshina Kannada');
    await tab.locator('#next-profile-step').click();
    await expect(tab.getByPlaceholder('Search occupations')).toBeVisible();
    expect((await readAccount()).district).toBe('Dakshina Kannada');
    await tab.reload();
    await expect(tab.getByPlaceholder('Search occupations')).toBeVisible();
    await tab.locator('[name=occupationChoice][value=school-student]').check();
    await tab.locator('#next-profile-step').click();
    await tab.locator('[name=schoolClass]').selectOption('10');
    await tab.locator('#next-profile-step').click();
    await tab.locator('#next-profile-step').click();
    await tab.locator('#next-profile-step').click();
    await tab.getByRole('button', { name: 'Review and complete profile' }).click();
    await expect(tab).toHaveURL(/#profile-complete$/);
    expect((await readAccount()).details.schoolClass).toBe('10');
    expect((await readAccount()).details.profileSavedSteps).toBeUndefined();
  } finally {
    await connectDatabase()`DELETE FROM public.app_accounts WHERE email = ${email}`;
  }
});
