import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { createCanvas } from '@napi-rs/canvas';
import { connectDatabase } from '../../db/neon.mjs';

test.describe.configure({ mode: 'serial' });

test('new account receives validated onboarding and photo cropping', async ({ page }) => {
    const email = `playwright-${randomUUID()}@example.invalid`;
    const password = 'PlaywrightTest!2026';
    await page.addInitScript(() => {
      class TestRecognition {
        start() {
          queueMicrotask(() => {
            const answer = window.testSpeechAnswers?.shift();
            if (answer) this.onresult?.({ results: [[{ transcript: answer }]] });
            this.onend?.();
          });
        }
        abort() { this.onend?.(); }
      }
      Object.defineProperty(window, 'webkitSpeechRecognition', { configurable: true, value: TestRecognition });
      Object.defineProperty(window, 'SpeechRecognition', { configurable: true, value: TestRecognition });
      speechSynthesis.speak = utterance => queueMicrotask(() => utterance.onend?.());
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

      await expect(page.getByRole('button', { name: /Ask Assistant/ })).toBeVisible();
      await expect(page.locator('#profile-welcome').getByText(/We use these answers to match you with scholarships and government schemes/)).toBeVisible();
      await expect(page.getByRole('button', { name: 'Start My Profile' })).toBeVisible();
      await page.locator('#next-step-action').click();
      await expect(page.locator('#profile-step-title')).toBeFocused();

      const indiaDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' });
      const today = indiaDate.format(new Date());
      const tomorrow = indiaDate.format(new Date(Date.now() + 86_400_000));
      await page.locator('input[name="dateOfBirth"]').fill(tomorrow);
      await page.locator('select[name="gender"]').selectOption('Prefer not to disclose');
      await page.locator('input[name="mobile"]').fill('9876543210');
      await expect(page.locator('select[name="preferredLanguage"]')).toHaveValue('en');
      await page.getByRole('button', { name: /Next/ }).click();
      await expect(page.locator('#account-status')).toHaveText('Please enter a valid date of birth.');
      await expect(page.locator('input[name="dateOfBirth"]')).toHaveAttribute('aria-invalid', 'true');

      await page.evaluate(() => { window.testSpeechAnswers = ['2012 5 12', 'confirm']; });
      await page.locator('#voice-profile-answer').click();
      await expect(page.getByRole('button', { name: 'Confirm answer' })).toBeVisible();
      await page.locator('#voice-profile-answer').click();
      await expect(page.locator('input[name="dateOfBirth"]')).toHaveValue('2012-05-12');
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
      await expect(page.locator('[name=occupationChoice][value=government-employee]')).toBeHidden();
      await expect(page.locator('.profile-education')).toHaveAttribute('data-relevant', 'true');
      await expect(page.locator('[data-profile-categories="farmer agricultural-worker"]')).toHaveAttribute('data-relevant', 'false');
      await page.getByRole('button', { name: /Next/ }).click();
      await expect(page.locator('[name=educationLevel]')).toBeHidden();
      await page.locator('[name=schoolBoard]').selectOption('karnataka');
      await expect(page.locator('[name=schoolClass] option')).toHaveCount(13);
      await page.locator('[name=schoolClass]').selectOption('5');
      await page.getByLabel('School name').fill('Mountain View');
      await page.getByRole('button', { name: /Mountain View Public School/ }).click();
      await expect(page.locator('[name=institutionState]')).toHaveValue('Karnataka');
      await expect(page.locator('[name=institutionDistrict]')).toHaveValue('Chikkamagaluru');
      await expect(page.locator('#qualification-suggestion')).toContainText('Class 4 completed');
      await page.locator('[name=qualificationCode]').selectOption('class-4');
      await page.locator('[name=gradingFormat]').selectOption('marks');
      await page.locator('[name=marksObtained]').fill('420');
      await page.locator('[name=maximumMarks]').fill('500');
      await expect(page.locator('[name=cgpaScale]')).toBeHidden();
      await expect(page.locator('[name=semester]')).toBeHidden();
      await page.goBack();
      await expect(page.getByPlaceholder('Search occupations')).toBeVisible();
      await page.getByRole('button', { name: /Next/ }).click();
      await expect(page.locator('[name=schoolClass]')).toHaveValue('5');
      await expect(page.locator('[name=marksObtained]')).toHaveValue('420');
      await page.locator('#previous-profile-step').click();
      await expect(page.getByPlaceholder('Search occupations')).toBeVisible();
      await page.getByRole('button', { name: /Next/ }).click();
      await page.locator('[name=schoolClass]').selectOption('9');
      await page.getByRole('button', { name: /Next/ }).click();
      await page.getByRole('button', { name: /Next/ }).click();
      await page.getByRole('button', { name: /Next/ }).click();
      await page.getByRole('button', { name: 'Review and complete profile' }).click();
      await expect(page.getByRole('heading', { name: 'Your profile is ready!' })).toBeVisible();
      await expect(page.locator('#profile-ready-action')).toBeVisible();
      await page.locator('#profile-ready-action').click();
      await expect(page).toHaveURL(/#find-benefits$/);
      await expect(page.locator('.benefit-summary')).toBeVisible();
      const applicationHelp = page.locator('#benefit-results').getByRole('button', { name: 'Help me apply' }).first();
      await expect(applicationHelp).toBeVisible();
      await applicationHelp.click();
      await expect(page.locator('.application-steps > li:visible')).toHaveCount(1);
      for (let step = 1; step < 8; step += 1) {
        await page.locator('.apply-next').click();
      }
      await page.locator('.application-steps > li:visible').getByRole('button', { name: 'Set reminder' }).click();
      await page.getByLabel('Reminder date').fill(today);
      await page.locator('.benefit-reminder').getByRole('button', { name: 'Set reminder' }).click();
      await expect(page.locator('#benefit-status')).toHaveText('Reminder saved.');
      await page.locator('.apply-next').click();
      await expect(page.getByRole('button', { name: 'Track this application' })).toBeVisible();
      const opportunity = await page.locator('article:has(.apply-help) h3').textContent();
      await page.getByRole('button', { name: 'Track this application' }).click();
      await expect(page).toHaveURL(/#library\/applications$/);
      await expect(page.locator('#catalog-results').getByText(opportunity, { exact: true })).toBeVisible();

      await page.goto('/#profile');
      await page.getByRole('button', { name: 'Edit profile' }).click();
      const picture = createCanvas(100, 100);
      picture.getContext('2d').fillRect(0, 0, 100, 100);
      const png = picture.toBuffer('image/png');
      await page.locator('#profile-photo-input').setInputFiles({ name: 'avatar.png', mimeType: 'image/png', buffer: png });
      await expect(page.getByRole('heading', { name: 'Adjust and crop photo' })).toBeVisible();
      await page.locator('#profile-photo-zoom').fill('1.4');
      await page.locator('#profile-photo-crop').getByRole('button', { name: 'Cancel' }).click();
      await expect(page.locator('#profile-photo-crop')).not.toBeVisible();

      await page.locator('#logout').click();
      await expect(page).toHaveURL(/#login$/);
      await page.getByLabel('Email address').fill(email);
      await page.getByLabel('Password', { exact: true }).fill(password);
      await page.getByRole('button', { name: 'Sign in', exact: true }).click();
      await expect(page.locator('#greeting')).toHaveText('Welcome, Playwright User');
    } finally {
      await connectDatabase()`DELETE FROM public.app_accounts WHERE email = ${email}`;
    }
});

test('Kannada farmer can continue with touch when speech is unavailable', async ({ page }) => {
    const email = `playwright-${randomUUID()}@example.invalid`;
    const password = 'PlaywrightTest!2026';
    await page.addInitScript(() => {
      for (const key of ['SpeechRecognition', 'webkitSpeechRecognition', 'speechSynthesis']) {
        Object.defineProperty(window, key, { configurable: true, value: undefined });
      }
    });
    try {
      await page.goto('/#register');
      await page.getByLabel('Full name').fill('Farmer Test');
      await page.getByLabel('Email address').fill(email);
      await page.getByLabel('Password', { exact: true }).fill(password);
      await page.getByLabel('Confirm password').fill(password);
      await page.getByText('I agree to the terms').click();
      await page.getByRole('button', { name: 'Create an account' }).click();
      await expect(page).toHaveURL(/#onboarding$/);
      await page.getByRole('button', { name: 'ಕನ್ನಡ', exact: true }).last().click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'kn');
      await page.locator('#next-step-action').click();
      await expect(page.locator('#voice-profile-answer')).toBeHidden();
      await page.locator('input[name="dateOfBirth"]').fill('1958-05-12');
      await page.locator('select[name="gender"]').selectOption('Prefer not to disclose');
      await page.locator('input[name="mobile"]').fill('9876543210');
      await page.locator('select[name="preferredLanguage"]').selectOption('kn');
      await page.locator('#next-profile-step').click();
      await page.locator('input[name="state"]').fill('Karnataka');
      await page.locator('input[name="district"]').fill('Dakshina Kannada');
      await page.locator('#next-profile-step').click();
      await page.locator('input[name="occupationChoice"][value="farmer"]').check();
      await expect(page.locator('[name=cgpa]')).toBeHidden();
      await page.locator('#next-profile-step').click();
      await page.locator('[name=studyStatus]').selectOption('never');
      await expect(page.locator('[name=qualificationCode]')).toBeHidden();
      await page.locator('#next-profile-step').click();
      await page.locator('#next-profile-step').click();
      await page.locator('select[name="farmerType"]').selectOption({ label: 'ಸ್ವಂತ ಜಮೀನು ಇರುವ ರೈತ' });
      await page.locator('#next-profile-step').click();
      await page.locator('#next-profile-step').click();
      await page.locator('#complete-profile').click();
      await expect(page.locator('#profile-ready-action')).toBeVisible();
      await page.locator('#next-step-action').click();
      await expect(page.locator('#benefit-results')).not.toBeEmpty();
      await expect(page.locator('html')).toHaveAttribute('lang', 'kn');
    } finally {
      await connectDatabase()`DELETE FROM public.app_accounts WHERE email = ${email}`;
    }
});
