import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolveScreen } from '../src/navigation.js';

test('dashboard deep links require sign-in but recovery is public', () => {
  assert.equal(resolveScreen('#eligibility', null), '#login');
  assert.equal(resolveScreen('#verify-email/token', null), '#verify-email/token');
});

test('verification and category onboarding precede the dashboard', () => {
  assert.equal(resolveScreen('#home', { email_verified_at: null, categories: [] }), '#verify-account');
  assert.equal(resolveScreen('#login', { email_verified_at: '2026-11-28', categories: [] }), '#onboarding');
  const account = { email_verified_at: '2026-11-28', categories: ['student'] };
  assert.equal(resolveScreen('', account), '#home');
  assert.equal(resolveScreen('#admin', account), '#home');
});
