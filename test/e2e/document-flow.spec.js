import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { connectDatabase } from '../../db/neon.mjs';

test('document planning, confirmed academic review, institution search and shared-device access', async ({ page }) => {
  const email = 'document-review-' + randomUUID() + '@example.invalid';
  const password = 'DocumentReview!2026';
  try {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/#login');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(page.locator('main a[href^="https://"]')).toHaveCount(0);
    await page.locator('#theme').click();
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const signup = await page.request.post('/api/account', { data: {
      action: 'register', name: 'Document review', email, password, confirmPassword: password, consent: true
    } });
    expect(signup.status()).toBe(201);
    const save = await page.request.put('/api/account', { data: {
      name: 'Document review', state: 'Karnataka', district: 'Dakshina Kannada', categories: ['student'],
      details: { dateOfBirth: '2005-02-25', country: 'India', preferredLanguage: 'en', gender: 'Prefer not to disclose',
        mobile: '9876543210', occupationTypes: 'college-student', educationLevel: 'Undergraduate' }
    } });
    expect(save.status()).toBe(200);
    await page.goto('/#profile');
    await page.reload();
    await page.locator('#edit-profile').click();
    await page.locator('[name=degree]').fill('B.Tech');
    await page.getByRole('button', { name: 'Browse institutions' }).click();
    await expect(page.locator('#institution-choices li').first()).toContainText('Dakshina Kannada');
    await page.locator('[name=institution]').fill('pace');
    const result = page.locator('#institution-choices').getByRole('button', { name: /P A COLLEGE OF ENGINEERING/i });
    await expect(result).toBeVisible();
    await result.click();
    await expect(page.locator('[name=institution]')).toHaveValue(/P A COLLEGE OF ENGINEERING/i);
    await expect(page.locator('#selected-institution-source a')).toHaveAttribute('href', 'https://vtu.ac.in/en/mysuru-affiliated-colleges/');
    await page.locator('[name=degree]').fill('B.Sc Nursing');
    await page.locator('[name=academicStructure]').selectOption('annual');
    await expect(page.locator('[name=semester]')).toBeHidden();
    await page.locator('[name=gradingFormat]').selectOption('cgpa');
    await page.locator('[name=cgpa]').fill('8');
    await page.locator('[name=cgpaScale]').fill('10');
    await expect(page.locator('[name=percentage]')).toBeHidden();
    await page.locator('[name=academicStructure]').selectOption('semester');
    await expect(page.locator('[name=semester]')).toBeVisible();
    await page.getByRole('button', { name: 'Browse institutions' }).click();
    await expect(page.locator('#institution-choices li').first()).toContainText(/nursing/i);
    await expect(page.locator('#institution-choices')).not.toContainText('P A COLLEGE OF ENGINEERING');

    await page.goto('/#docs');
    await expect(page.getByRole('heading', { name: 'My documents' })).toBeVisible();
    await page.getByText('Review education history', { exact: true }).click();
    const education = page.locator('#academic-form');
    await education.locator('[name=educationHistory]').selectOption('current');
    await education.locator('[name=completedClass]').fill('10');
    await education.locator('[name=academicProgressStatus]').selectOption('waiting');
    await education.locator('[name=confirmed]').check();
    await education.getByLabel('Remind me to review on').fill('2020-01-01');
    await education.getByRole('button', { name: 'Save changes' }).click();
    await expect(education.getByRole('status')).toHaveText('Choose today or a future date for your review reminder.');
    const pastReminder = await page.request.post('/api/account', { data: { action: 'academic-review', details: {
      educationHistory: 'current', academicReviewOn: '1999-01-01', confirmed: true
    } } });
    expect(pastReminder.status()).toBe(400);
    expect(await pastReminder.json()).toMatchObject({ error: 'past_reminder_date' });
    await education.getByLabel('Remind me to review on').fill('');
    await education.getByRole('button', { name: 'Save changes' }).click();
    await expect(education.getByRole('status')).toHaveText('Education history saved.');
    const { account } = await (await page.request.get('/api/account')).json();
    expect(account.details).toMatchObject({ completedClass: '10', academicProgressStatus: 'waiting', educationLevel: 'Undergraduate' });
    await page.getByRole('button', { name: 'Add marks from completed study' }).click();
    await expect(page.locator('#vault-upload select[name=stage]')).toHaveValue('sslc');

    await page.goto('/#docs/opportunity=pm-usp-csss');
    const plan = page.locator('#document-plan');
    await expect(plan.getByRole('heading', { name: 'Prepare your required documents' })).toBeVisible();
    await expect(plan).toContainText('Second PUC or Class 12');
    await expect(page.locator('#vault-list')).toBeHidden();
    await plan.getByLabel('Application type').selectOption('renewal');
    await expect(plan).toContainText('Undergraduate');
    await expect(plan).not.toContainText('Family income certificate');

    await page.locator('#logout').click();
    await expect(page).toHaveURL(/#login$/);
    await page.locator('#email').fill(email);
    await page.locator('#password').fill(password);
    await page.locator('[name=sharedDevice]').check();
    await expect(page.locator('[name=remember]')).toBeDisabled();
    await page.locator('#auth-form button[type=submit]').click();
    await expect(page).toHaveURL(/#home$/);
    await page.goto('/#docs');
    await expect(page.getByRole('heading', { name: 'Unlock private documents' })).toBeVisible();
    await page.locator('#vault-unlock input').fill(password);
    await page.getByRole('button', { name: 'Unlock vault' }).click();
    await page.getByRole('button', { name: 'Add a document', exact: true }).click();
    await expect(page.locator('#vault-upload')).toBeVisible();
    await expect(page.locator('#vault-unlock')).toBeHidden();
    const farmer = await page.request.put('/api/account', { data: {
      name: 'Document review', state: 'Karnataka', district: 'Dakshina Kannada', categories: ['farmer'],
      details: { dateOfBirth: '2005-02-25', country: 'India', preferredLanguage: 'en', gender: 'Prefer not to disclose',
        mobile: '9876543210', occupationTypes: 'farmer', farmerType: 'Landowning Farmer', landOwnership: 'Owned' }
    } });
    expect(farmer.status()).toBe(200);
    await page.reload();
    await page.getByText('Review education history', { exact: true }).click();
    await education.locator('[name=educationHistory]').selectOption('no');
    await education.getByRole('button', { name: 'Save changes' }).click();
    await expect(education.getByRole('status')).toHaveText('Education history saved.');
    await expect(page.getByRole('button', { name: 'Add marks from completed study' })).toHaveCount(0);
    await page.getByText('Optional documents for this profile', { exact: true }).click();
    await expect(page.getByRole('button', { name: /Land or cultivation record/ })).toBeVisible();
  } finally {
    await connectDatabase()`DELETE FROM public.app_accounts WHERE email = ${email}`;
  }
});
