import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { connectDatabase } from '../../db/neon.mjs';

test.describe.configure({ mode: 'serial' });

test('new account receives validated onboarding and photo cropping', async ({ page }) => {
    const email = `playwright-${randomUUID()}@example.invalid`;
    const password = 'PlaywrightTest!2026';
    await page.addInitScript(() => {
      class TestRecognition { start() { queueMicrotask(() => this.onend?.()); } }
      Object.defineProperty(window, 'webkitSpeechRecognition', { configurable: true, value: TestRecognition });
    });
    try {
      await page.goto('/#register');
      await page.getByLabel('Full name').fill('Playwright User');
      await page.getByLabel('Email address').fill(email);
      await page.getByLabel('Password', { exact: true }).fill(password);
      await page.getByLabel('Confirm password').fill(password);
      await page.getByText('I agree to the terms').click();
      await page.getByRole('button', { name: 'Create an account' }).click();
      await expect(page).toHaveURL(/#onboarding$/);

      await expect(page.getByRole('button', { name: /Voice Assistant/ })).toBeVisible();
      await expect(page.locator('#profile-welcome').getByText(/We use these answers to match you with scholarships and government schemes/)).toBeVisible();
      await expect(page.getByRole('button', { name: 'Start My Profile' })).toBeVisible();
      await page.getByRole('button', { name: 'Start My Profile' }).click();

      const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
      await page.locator('input[name="dateOfBirth"]').fill(today);
      await page.locator('select[name="preferredLanguage"]').selectOption('en');
      await page.getByRole('button', { name: /Next/ }).click();
      await expect(page.locator('#account-status')).toHaveText('Please enter a valid date of birth.');
      await expect(page.locator('input[name="dateOfBirth"]')).toHaveAttribute('aria-invalid', 'true');

      await page.locator('input[name="dateOfBirth"]').fill('2010-05-12');
      await page.getByRole('button', { name: /Next/ }).click();
      await page.locator('input[name="state"]').fill('Karnataka');
      await page.locator('input[name="district"]').fill('Dakshina Kannada');
      await page.getByRole('button', { name: /Next/ }).click();
      await expect(page.getByPlaceholder('Search occupations')).toBeVisible();
      const farmer = page.locator('input[name="occupationChoice"][value="farmer"]');
      await farmer.check();
      await expect(page.locator('[data-profile-categories="farmer agricultural-worker"]')).toHaveAttribute('data-relevant', 'true');
      await farmer.uncheck();
      await page.locator('input[name="occupationChoice"][value="school-student"]').check();
      await expect(page.locator('[data-profile-categories="student"]')).toHaveAttribute('data-relevant', 'true');
      await expect(page.locator('[data-profile-categories="farmer agricultural-worker"]')).toHaveAttribute('data-relevant', 'false');
      await page.getByRole('button', { name: /Next/ }).click();
      await page.locator('select[name="educationLevel"]').selectOption('Secondary education');
      await page.getByRole('button', { name: /Next/ }).click();
      await page.getByRole('button', { name: /Next/ }).click();
      await page.getByRole('button', { name: 'Review and complete profile' }).click();
      await expect(page.getByRole('heading', { name: 'Your profile is ready!' })).toBeVisible();
      await expect(page.locator('#profile-ready-action')).toBeVisible();
      await page.locator('#profile-ready-action').click();
      await expect(page).toHaveURL(/#find-benefits$/);
      await expect(page.locator('#benefit-results').getByRole('heading', { name: /We found verified opportunities/ })).toBeVisible();
      const applicationHelp = page.locator('#benefit-results').getByRole('button', { name: 'Help me apply' }).first();
      await expect(applicationHelp).toBeVisible();
      await applicationHelp.click();
      await expect(page.locator('.application-steps')).toContainText('9. Track your application');

      await page.goto('/#profile');
      await page.getByRole('button', { name: 'Edit profile' }).click();
      const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFElEQVR4nGP8z8DAwMDAxMDAwMAAAAwBAQDJ/pLvAAAAAElFTkSuQmCC', 'base64');
      await page.locator('#profile-photo-input').setInputFiles({ name: 'avatar.png', mimeType: 'image/png', buffer: png });
      await expect(page.getByRole('heading', { name: 'Adjust and crop photo' })).toBeVisible();
      await page.locator('#profile-photo-zoom').fill('1.4');
      await page.getByRole('button', { name: 'Use this photo' }).click();
      await expect(page.locator('.profile-avatar-image')).toBeVisible();
    } finally {
      await connectDatabase()`DELETE FROM public.app_accounts WHERE email = ${email}`;
    }
});
