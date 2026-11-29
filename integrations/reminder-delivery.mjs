import { readFile } from 'node:fs/promises';
import { importPKCS8, SignJWT } from 'jose';

const tokenEndpoint = 'https://oauth2.googleapis.com/token';

async function post(url, headers, body, request) {
  const response = await request(url, {
    method: 'POST', headers, body, redirect: 'error', signal: AbortSignal.timeout(12_000)
  });
  if (!response.ok) throw new Error('Provider request failed with HTTP ' + response.status);
  return response.json();
}

export async function sendReminderSms({ authKey, templateId, phone, variables = {} }, request = fetch) {
  if (!authKey || !templateId || !/^\+91[6-9]\d{9}$/.test(phone ?? '') ||
      Object.entries(variables).some(([key, value]) => !/^[A-Za-z][A-Za-z0-9_]*$/.test(key) ||
        key.toLowerCase() === 'mobiles' || typeof value !== 'string')) {
    throw new Error('Invalid SMS configuration or recipient');
  }
  const response = await post('https://control.msg91.com/api/v5/flow', {
    Accept: 'application/json', 'Content-Type': 'application/json', authkey: authKey
  }, JSON.stringify({ template_id: templateId, short_url: '0', recipients: [{ ...variables, mobiles: phone.slice(1) }] }), request);
  if (response.type !== 'success' || typeof response.message !== 'string' || !response.message) {
    throw new Error('MSG91 did not accept the test message');
  }
  return response.message;
}

export async function firebaseCredentials(path) {
  const account = JSON.parse(await readFile(path, 'utf8'));
  if (account.type !== 'service_account' || !/^[a-z][a-z0-9-]+$/.test(account.project_id ?? '') ||
      !account.client_email || !account.private_key) throw new Error('Invalid Firebase service account');
  const key = await importPKCS8(account.private_key, 'RS256');
  const assertion = await new SignJWT({ scope: 'https://www.googleapis.com/auth/firebase.messaging' })
    .setProtectedHeader({ alg: 'RS256' }).setIssuer(account.client_email)
    .setAudience(tokenEndpoint).setIssuedAt().setExpirationTime('10m').sign(key);
  return { projectId: account.project_id, assertion };
}

export async function sendReminderPush({ projectId, assertion, deviceToken, validateOnly = true, body = 'This is a deadline reminder delivery test.' }, request = fetch) {
  if (!/^[a-z][a-z0-9-]+$/.test(projectId ?? '') || !assertion || !deviceToken?.trim()) {
    throw new Error('Invalid Firebase configuration or device token');
  }
  const auth = await post(tokenEndpoint, { 'Content-Type': 'application/x-www-form-urlencoded' },
    new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }), request);
  if (!auth.access_token) throw new Error('Google did not issue an access token');
  const response = await post('https://fcm.googleapis.com/v1/projects/' + projectId + '/messages:send', {
    Authorization: 'Bearer ' + auth.access_token, 'Content-Type': 'application/json'
  }, JSON.stringify({
    validate_only: validateOnly,
    message: { token: deviceToken, notification: {
      title: 'Check My Eligibility', body
    } }
  }), request);
  if (typeof response.name !== 'string' || !response.name) throw new Error('Firebase returned no message confirmation');
  return response.name;
}

export function reminderMessage(language, title) {
  return language === 'kn'
    ? { subject: 'ಅರ್ಜಿ ಜ್ಞಾಪನೆ', body: title + ' ಅರ್ಜಿಗೆ ಇಂದು ಜ್ಞಾಪನೆ ಇದೆ. ವಿವರಗಳಿಗಾಗಿ ನನ್ನ ಸಂಗ್ರಹವನ್ನು ತೆರೆಯಿರಿ.' }
    : { subject: 'Application reminder', body: 'You have an application reminder today for ' + title + '. Open My Library for details.' };
}

export async function sendReminderEmail({ apiKey, from, email, subject, body }, request = fetch) {
  const result = await post('https://api.resend.com/emails', {
    Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json'
  }, JSON.stringify({ from, to: [email], subject, text: body }), request);
  if (typeof result.id !== 'string' || !result.id) throw new Error('Resend did not accept the reminder');
  return result.id;
}
