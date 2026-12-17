import { expect, test } from '@playwright/test';

test('LGD location choices follow the geographic parent and preserve saved addresses', async ({ page }) => {
  await page.addInitScript(() => {
    class TestRecognition {
      start() {
        window.recognitionLanguage = this.lang;
        queueMicrotask(() => {
          this.onresult?.({ results: [[{ transcript: window.locationAnswer }]] });
          this.onend?.();
        });
      }
      abort() { this.onend?.(); }
    }
    Object.defineProperty(window, 'SpeechRecognition', { configurable: true, value: TestRecognition });
  });
  const account = {
    id: 'location-test', name: 'Test profile', email: 'location@example.invalid',
    profile_owner_id: 'owner', categories: ['farmer'], state: 'Karnataka', district: 'Dakshina Kannada',
    details: { taluk: 'Moodabidri', locality: 'Previously saved locality', pinCode: '574227' },
    requires_email_verification: false
  };
  await page.route(url => url.pathname === '/api/account', route => route.fulfill({ json:
    route.request().url().includes('view=profiles') ? { profiles: [account] } : { account }
  }));
  await page.route('**/api/opportunities', route => route.fulfill({ json: { opportunities: [] } }));
  await page.goto('/#profile');
  await page.getByRole('button', { name: 'Edit profile' }).click();
  const state = page.locator('#address-state');
  const district = page.locator('#address-district');
  const taluk = page.locator('#address-taluk');
  const locality = page.locator('#address-locality');
  const options = name => page.locator('#location-list-' + name).getByRole('option');
  const open = name => page.locator('[data-location-field="' + name + '"] .location-open').click();
  await expect(taluk).toHaveValue('Moodabidri');
  await expect(locality).toHaveValue('Previously saved locality');
  await open('taluk');
  await expect(options('taluk')).toHaveText(['Bantval', 'Beltangadi', 'Kadaba', 'Mangaluru', 'Moodubidire', 'Mulki', 'Puttur', 'Sulya', 'Ullala']);
  await taluk.fill('ಉಲ್ಲಾ');
  await expect(options('taluk')).toHaveText(['Ullala']);
  await taluk.press('ArrowDown');
  await taluk.press('Enter');
  await expect(taluk).toHaveValue('Ullala');
  await expect(locality).toHaveValue('');

  await open('state');
  await expect(options('state')).toHaveCount(36);
  await state.fill('Keral');
  await options('state').filter({ hasText: 'Kerala' }).click();
  await expect(district).toHaveValue('');
  await expect(taluk).toHaveValue('');
  await open('district');
  await options('district').filter({ hasText: 'Kasaragod' }).click();
  await open('taluk');
  await expect(options('taluk')).toHaveCount(4);
  await options('taluk').filter({ hasText: 'Hosdurg' }).click();
  await expect(taluk).toHaveValue('Hosdurg');

  await open('state');
  await options('state').filter({ hasText: 'Maharashtra' }).click();
  await open('district');
  await options('district').filter({ hasText: /^Pune$/ }).click();
  await open('taluk');
  await expect(options('taluk')).toHaveCount(14);
  await options('taluk').filter({ hasText: 'Haveli' }).click();
  await expect(taluk).toHaveValue('Haveli');
  await locality.fill('Manual village');
  await locality.press('Tab');
  await expect(locality).toHaveValue('Manual village');
  await expect(page.locator('input[name=pinCode]')).toHaveValue('574227');

  await page.locator('#language').click();
  await expect(page.locator('#profile-form')).toBeVisible();
  await expect(locality).toHaveValue('Manual village');
  await expect(taluk).toHaveValue('Haveli');
  await open('state');
  await options('state').filter({ hasText: /Karnataka/ }).click();
  await open('district');
  await options('district').filter({ hasText: /Dakshina Kannada/ }).click();
  await open('taluk');
  await expect(options('taluk')).toHaveCount(9);
  await page.evaluate(() => { window.locationAnswer = 'ಕಡಬ'; });
  await page.locator('[data-location-field="taluk"] .location-voice').click();
  await expect(taluk).toHaveValue('Kadaba');
  expect(await page.evaluate(() => window.recognitionLanguage)).toBe('kn-IN');
});
