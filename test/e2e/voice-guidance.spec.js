import { expect, test } from '@playwright/test';
import { profileCompletion } from '../../src/profile-fields.js';

const base = { id: 'voice-low', name: 'Private example name', email: 'private-guidance@gmail.com',
  requires_email_verification: false, categories: [], details: {} };
const personal = { dateOfBirth: '2011-05-10', gender: 'Prefer not to disclose', preferredLanguage: 'en', country: 'India' };
const midway = { ...base, id: 'voice-mid', profile_owner_id: base.id, name: 'Partly complete profile', details: personal };
const complete = { ...base, id: 'voice-ready', profile_owner_id: base.id, name: 'Complete profile', categories: ['student'],
  state: 'Karnataka', district: 'Dakshina Kannada', details: { ...personal, mobile: '9876543210',
    occupationTypes: 'school-student', educationLevel: 'Secondary education', studyStatus: 'current', schoolClass: '9' } };
const scholarship = { slug: 'pm-usp-csss', title: 'PM-USP CSSS', provider: 'Ministry of Education', kind: 'scholarship',
  source_url: 'https://scholarships.gov.in/', summary: 'Scholarship for students.', summary_kn: 'ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ವಿದ್ಯಾರ್ಥಿವೇತನ.',
  category_tags: ['student'], last_verified_on: '2026-12-17', application_status: 'open', availability: 'open',
  eligibility_status: 'meets', reasons: ['You meet the test criteria.'], missing: [], rule_based: true };
const scheme = { ...scholarship, slug: 'pm-kisan', title: 'PM-KISAN', provider: 'Ministry of Agriculture', kind: 'scheme',
  source_url: 'https://pmkisan.gov.in/', category_tags: ['farmer'] };

async function mount(page, primary = base) {
  const state = { docs: [], trial: primary };
  await page.addInitScript(() => {
    window.spoken = [];
    window.cancels = 0;
    window.hear = 'Where can I upload my income certificate?';
    Object.defineProperty(window, 'SpeechRecognition', { configurable: true, value: class {
      start() {
        window.heardLanguage = this.lang;
        queueMicrotask(() => { this.onresult?.({ results: [[{ transcript: window.hear }]] }); this.onend?.(); });
      }
      abort() { this.onend?.(); }
    } });
    speechSynthesis.getVoices = () => [
      { name: 'English standard', lang: 'en-IN' }, { name: 'Indian English Natural', lang: 'en-IN' },
      { name: 'Kannada Natural', lang: 'kn-IN' }
    ];
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    speechSynthesis.speak = utterance => {
      window.spoken.push({ text: utterance.text, language: utterance.lang, voice: utterance.voice.name });
      queueMicrotask(() => utterance.onend?.());
    };
    speechSynthesis.cancel = () => { window.cancels++; };
  });
  await page.route(url => url.pathname === '/api/account', route => {
    const params = new URL(route.request().url()).searchParams;
    const profiles = [base, midway, complete];
    if (params.get('view') === 'profiles') return route.fulfill({ json: { profiles } });
    if (params.get('view') === 'library') return route.fulfill({ json: { entries: [{ ...scheme, status: 'submitted', documents: {} }] } });
    if (params.get('view') === 'guide') return route.fulfill({ json: { enabled: true } });
    if (params.get('view') === 'conversations') return route.fulfill({ json: { conversations: [] } });
    if (route.request().postDataJSON()?.action === 'guide') {
      return route.fulfill({ json: { answer: 'ಯುವ ನಿಧಿಯ ಅರ್ಹತಾ ಷರತ್ತುಗಳನ್ನು ಅಧಿಕೃತ ಪುಟದಲ್ಲಿ ನೋಡಿ.' } });
    }
    return route.fulfill({ json: { account: profiles.find(profile => profile.id === params.get('profile_id')) ?? state.trial } });
  });
  await page.route('**/api/opportunities', route => route.fulfill({ json: { opportunities: [scholarship, scheme] } }));
  await page.route('**/api/eligibility*', route => route.fulfill({ json: { results: [scholarship, scheme], questions: [] } }));
  await page.route('**/api/documents*', route => route.fulfill({ json: { documents: state.docs, configured: true } }));
  return state;
}

test('guidance highlights incomplete profile controls, speaks briefly and follows the current form', async ({ page }) => {
  expect(profileCompletion(base)).toBe(10);
  expect(profileCompletion(midway)).toBe(50);
  await mount(page);
  await page.goto('/#onboarding');
  const guide = page.locator('#assist-guide');
  await guide.click();
  await expect(page.locator('#start-profile')).toHaveClass(/guided-target/);
  await expect(page.locator('#start-profile')).toBeInViewport();
  await expect(page.locator('#guidance-spotlight')).toBeVisible();
  await expect(page.locator('#guidance-spotlight')).toContainText('finish your profile');
  const spoken = () => page.evaluate(() => window.spoken);
  expect(await spoken()).toEqual([expect.objectContaining({ text: expect.stringContaining('finish your profile'), voice: 'Indian English Natural' })]);
  await page.getByRole('button', { name: 'Repeat instruction' }).click();
  await expect.poll(async () => (await spoken()).length).toBe(2);
  await page.getByRole('button', { name: 'Complete my profile' }).click();
  await expect(page.locator('[name=dateOfBirth]')).toHaveClass(/guided-target/);
  await page.getByRole('button', { name: 'Pause guidance' }).click();
  await expect(page.locator('.guided-target')).toHaveCount(0);
  await page.getByRole('button', { name: 'Resume guidance' }).click();
  await expect(page.locator('[name=dateOfBirth]')).toHaveClass(/guided-target/);
  await page.getByRole('button', { name: 'Skip step' }).click();
  await expect(page.locator('[name=gender]')).toHaveClass(/guided-target/);
  await page.getByRole('button', { name: 'Exit guidance' }).click();
  await expect(page.locator('.guided-target')).toHaveCount(0);

  await page.locator('#active-person').selectOption(midway.id);
  await guide.click();
  await page.getByRole('button', { name: 'Complete my profile' }).click();
  await expect(page.locator('[name=mobile]')).toHaveClass(/guided-target/);
  await page.locator('[name=mobile]').fill('9876543210');
  await page.locator('#next-profile-step').click();
  await page.locator('#address-state').fill('Karnataka');
  await page.locator('#address-district').fill('Dakshina Kannada');
  await page.locator('#next-profile-step').click();
  await page.locator('[name=occupationChoice][value=school-student]').check();
  await page.locator('#next-profile-step').click();
  await expect(page.locator('[name=educationLevel]')).toHaveClass(/guided-target/);
  await expect(page.locator('#next-step-title')).toContainText('Choose your current education level');
  await page.goBack();
  await expect(page.locator('#next-profile-step')).toHaveClass(/guided-target/);
  const allSpeech = JSON.stringify(await spoken());
  expect(allSpeech).not.toMatch(/gmail|9876543210|Private example name|Partly complete profile/u);
});

test('guidance follows real results, document readiness, application status and bilingual voice input', async ({ page }) => {
  expect(profileCompletion(complete)).toBe(100);
  const state = await mount(page, complete);
  const guide = page.locator('#assist-guide');
  await page.goto('/#home');
  await guide.click();
  await expect(page.locator('.primary-benefit-action')).toHaveClass(/guided-target/);
  await page.locator('#next-step-action').click();
  await expect(page.locator('#match-pm-usp-csss [data-voice-action=apply]')).toHaveClass(/guided-target/);
  await page.goto('/#explore-search/opportunity=pm-usp-csss');
  await expect(page.locator('#catalog-results [data-guide-documents]')).toHaveClass(/guided-target/);
  await page.goto('/#explore-search/opportunity=pm-kisan');
  await expect(page.locator('#catalog-results [data-guide-documents]')).toHaveClass(/guided-target/);
  await page.locator('#next-step-action').click();
  await expect(page.locator('#document-plan [data-guide-upload]')).toHaveClass(/guided-target/);
  await page.locator('#next-step-action').click();
  await expect(page.locator('#vault-upload [name=name]')).toHaveClass(/guided-target/);
  state.docs = [{ id: 'test-record', name: 'Land record', category: 'land-record', state: 'ready' }];
  await page.reload();
  await expect(page.locator('#document-plan [data-guide-official]')).toHaveClass(/guided-target/);
  await expect(page.locator('#next-step-title')).toContainText('Your required documents are ready');
  await page.goto('/#library/applications');
  await expect(page.locator('[data-guide-status=submitted] select')).toHaveClass(/guided-target/);
  await page.goto('/#scam');
  await expect(page.locator('#check-form #value')).toHaveClass(/guided-target/);
  await page.locator('#check-form #value').fill('https://scholarships.gov.in/');
  await expect(page.locator('#analyze')).toHaveClass(/guided-target/);
  await page.locator('#assist-speak').click();
  await page.locator('#assist-mic').click();
  await expect(page.locator('#assist-question')).toHaveValue('Where can I upload my income certificate?');
  expect(await page.evaluate(() => window.heardLanguage)).toBe('en-IN');
  await page.locator('#assist-voice button[type=submit]').click();
  await expect(page.locator('#assist-confirm a')).toHaveAttribute('href', '#docs/category=income&action=upload');
  await page.locator('#assist-stop').click();
  expect(await page.evaluate(() => window.cancels)).toBeGreaterThan(0);
  await page.locator('#language').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'kn');
  await page.locator('#assist-speak').click();
  await expect(page.locator('#assist-language')).toHaveValue('kn');
  await page.evaluate(() => { window.hear = 'ಯುವ ನಿಧಿ ಬಗ್ಗೆ ಹೇಳಿ'; });
  await page.locator('#assist-mic').click();
  await page.locator('#assist-voice button[type=submit]').click();
  await expect(page.locator('#assist-status')).toContainText('ಅರ್ಹತಾ ಷರತ್ತುಗಳನ್ನು');
  expect(await page.evaluate(() => window.heardLanguage)).toBe('kn-IN');
  expect(await page.evaluate(() => window.spoken.at(-1))).toMatchObject({ language: 'kn-IN', voice: 'Kannada Natural' });
  await page.locator('#assist-toggle').click();
  await expect(page.locator('#assist-read-section')).toBeVisible();
});
