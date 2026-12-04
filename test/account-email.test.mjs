import test from 'node:test';
import assert from 'node:assert/strict';
import { accountEmailIssue } from '../integrations/account-email.mjs';

test('account email rejects test senders, including display-name syntax', () => {
  const env = { APP_URL: 'https://example.org', RESEND_API_KEY: 'test-key' };
  assert.equal(accountEmailIssue({ ...env, RESEND_FROM: 'onboarding@resend.dev' }), 'email_test_sender');
  assert.equal(accountEmailIssue({ ...env, RESEND_FROM: 'Check My Eligibility <onboarding@RESEND.DEV>' }), 'email_test_sender');
});

test('account email requires a real sender configuration and an allowed link origin', () => {
  const env = { RESEND_FROM: 'Accounts <accounts@example.org>', RESEND_API_KEY: 'test-key' };
  assert.equal(accountEmailIssue({ ...env, APP_URL: 'https://example.org' }), null);
  assert.equal(accountEmailIssue({ ...env, APP_URL: 'http://127.0.0.1:5173' }), null);
  assert.equal(accountEmailIssue({ ...env, APP_URL: 'http://example.org' }), 'email_unavailable');
  assert.equal(accountEmailIssue({ ...env, APP_URL: 'https://example.org', RESEND_API_KEY: '' }), 'email_unavailable');
});
