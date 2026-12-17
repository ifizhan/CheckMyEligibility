import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveScreen } from '../src/navigation.js';
import { assistanceBar } from '../src/assistance.js';
import { activityHub, exploreHub } from '../src/information-architecture.js';
import { matchesActivityView } from '../src/opportunities.js';
import { proactiveGuidance } from '../src/proactive-guidance.js';
import { guidanceSteps } from '../src/guidance-context.js';

const completeAccount = { email_verified_at: '2026-11-28', name: 'Student', state: 'Karnataka', district: 'Mangaluru', categories: ['student'], details: {
  dateOfBirth: '2005-01-01', gender: 'Prefer not to disclose', mobile: '9876543210', preferredLanguage: 'en', country: 'India',
  occupationTypes: 'college-student', educationLevel: 'Undergraduate'
} };

test('dashboard deep links require sign-in but recovery is public', () => {
  assert.equal(resolveScreen('#eligibility', null), '#login');
  assert.equal(resolveScreen('#verify-email/token', null), '#verify-email/token');
  assert.equal(resolveScreen('', null), '#register');
});

test('verification and category onboarding precede the dashboard', () => {
  assert.equal(resolveScreen('#home', { email_verified_at: null, categories: [] }), '#verify-account');
  assert.equal(resolveScreen('#login', { email_verified_at: '2026-11-28', categories: [] }), '#onboarding');
  const account = completeAccount;
  assert.equal(resolveScreen('', account), '#home');
  assert.equal(resolveScreen('#admin', account), '#home');
});

test('pilot accounts can continue without email verification when the server marks it optional', () => {
  const account = { email_verified_at: null, requires_email_verification: false, categories: [] };
  assert.equal(resolveScreen('#home', account), '#onboarding');
  assert.equal(resolveScreen('#home', { ...completeAccount, requires_email_verification: false }), '#home');
});

test('nested My Activity destinations remain accessible to signed-in users', () => {
  const account = completeAccount;
  assert.equal(resolveScreen('#library/saved', account), '#library/saved');
  assert.equal(resolveScreen('#library/applications', account), '#library/applications');
  assert.equal(resolveScreen('#library/calendar', account), '#library/calendar');
});

test('a draft can access its vault while eligibility still requires profile review', () => {
  const account = { ...completeAccount, details: { ...completeAccount.details, profileReviewRequired: 'yes' } };
  assert.equal(resolveScreen('#docs/category=birth', account), '#docs/category=birth');
  assert.equal(resolveScreen('#find-benefits', account), '#onboarding');
  assert.equal(resolveScreen('#docs/category=birth', null), '#login');
});

test('Explore and My Activity group secondary features without expanding primary navigation', () => {
  const explore = exploreHub('en');
  const activity = activityHub('en');
  assert.match(explore, /#explore-scholarships/);
  assert.match(explore, /#explore-schemes/);
  assert.match(activity, /#library\/saved/);
  assert.match(activity, /#library\/applications/);
  assert.match(activity, /#docs/);
  assert.match(activity, /#library\/calendar/);
  assert.match(activity, /Future Opportunities/);
});

test('compact assistance exposes one top-level control and keeps secondary tools collapsed', () => {
  const html = assistanceBar('en');
  assert.equal((html.match(/id="assist-toggle"/g) ?? []).length, 1);
  assert.match(html, /id="assist-tools" class="assist-tools" hidden/);
  assert.match(html, /Read This Page/);
  assert.match(html, /Ask Assistant/);
  assert.match(html, /Show Me What to Do/);
  assert.ok(html.indexOf('id="assist-speak"') < html.indexOf('id="assist-tools"'));
});

test('profile completion confirmation remains available after onboarding', () => {
  assert.equal(resolveScreen('#profile-complete', completeAccount), '#profile-complete');
});

test('incomplete returning profiles can reopen guided onboarding', () => {
  const account = { email_verified_at: '2026-11-28', name: 'Student', state: 'Karnataka', district: '', categories: ['student'], details: {} };
  assert.equal(resolveScreen('#onboarding', account), '#onboarding');
  const [step] = guidanceSteps('en', '#home', account, { querySelector: () => null, querySelectorAll: () => [] });
  assert.match(step.message, /finish your profile/);
  assert.equal(step.href, '#onboarding');
});

test('profile completion route recommends the eligibility check even when optional profile fields remain', () => {
  const account = completeAccount;
  const html = proactiveGuidance('en', '#profile-complete', account);
  assert.match(html, /id="next-step-action"/);
  const [step] = guidanceSteps('en', '#profile-complete', account, { querySelector: () => null, querySelectorAll: () => [] });
  assert.match(step.message, /Your profile is ready/);
  assert.equal(step.href, '#find-benefits');
});

test('saved opportunities and tracked applications stay in separate activity views', () => {
  assert.equal(matchesActivityView({ status: 'saved' }, true, 'saved'), true);
  assert.equal(matchesActivityView({ status: 'preparing' }, true, 'saved'), false);
  assert.equal(matchesActivityView({ status: 'saved' }, true, 'applications'), false);
  assert.equal(matchesActivityView({ status: 'submitted' }, true, 'applications'), true);
  assert.equal(matchesActivityView({ status: 'saved' }, true, 'calendar'), true);
});
