export function verificationRequired(environment = process.env) {
  return environment.REQUIRE_EMAIL_VERIFICATION === 'true';
}

export function accountHasAccess(account, required = verificationRequired()) {
  return Boolean(account && (!required || account.email_verified_at));
}

export function exposeAccessPolicy(account, required = verificationRequired()) {
  return account ? { ...account, requires_email_verification: required } : null;
}
