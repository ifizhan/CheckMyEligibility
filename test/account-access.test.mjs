import assert from 'node:assert/strict';
import { test } from 'node:test';
import { accountHasAccess, exposeAccessPolicy, verificationRequired } from '../account-access.mjs';

test('email verification policy is explicit and defaults to optional pilot access', () => {
  assert.equal(verificationRequired({}), false);
  assert.equal(verificationRequired({ REQUIRE_EMAIL_VERIFICATION: 'false' }), false);
  assert.equal(verificationRequired({ REQUIRE_EMAIL_VERIFICATION: 'true' }), true);
});

test('optional mode grants account access without falsely marking the email verified', () => {
  const account = { id: '1', email_verified_at: null };
  assert.equal(accountHasAccess(account, false), true);
  assert.equal(accountHasAccess(account, true), false);
  assert.deepEqual(exposeAccessPolicy(account, false), { ...account, requires_email_verification: false });
  assert.equal(account.email_verified_at, null);
});
