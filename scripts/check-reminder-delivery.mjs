import { firebaseCredentials, sendReminderPush, sendReminderSms } from '../integrations/reminder-delivery.mjs';

const [channel, action] = process.argv.slice(2);
const env = process.env;
const settings = {
  sms: ['MSG91_AUTH_KEY', 'MSG91_TEMPLATE_ID', 'MSG91_TEST_PHONE'],
  push: ['GOOGLE_APPLICATION_CREDENTIALS', 'FCM_TEST_DEVICE_TOKEN']
};
try {
  if (!Object.hasOwn(settings, channel) || !['--check', '--validate', '--send'].includes(action) ||
      (channel === 'sms' && action === '--validate')) {
    throw new Error('Usage: check-reminder-delivery.mjs sms --check|--send or push --check|--validate|--send');
  }
  const missing = settings[channel].filter(name => !env[name]?.trim());
  if (missing.length) throw new Error('Missing configuration: ' + missing.join(', '));
  if (action === '--check') {
    console.log('Required configuration is present. No provider request made.');
  } else if (channel === 'sms') {
    await sendReminderSms({ authKey: env.MSG91_AUTH_KEY, templateId: env.MSG91_TEMPLATE_ID, phone: env.MSG91_TEST_PHONE,
      variables: JSON.parse(env.MSG91_TEST_VARIABLES || '{}') });
    console.log('MSG91 accepted the test SMS. Confirm receipt on the opted-in phone.');
  } else {
    const validateOnly = action === '--validate';
    await sendReminderPush({ ...await firebaseCredentials(env.GOOGLE_APPLICATION_CREDENTIALS),
      deviceToken: env.FCM_TEST_DEVICE_TOKEN, validateOnly });
    console.log(validateOnly ? 'Firebase accepted validation. No notification was sent.' :
      'Firebase accepted the test notification. Confirm receipt on the registered device.');
  }
} catch (error) {
  const message = error.message;
  console.error(/^(Missing configuration:|Usage:|Provider request failed with HTTP )/.test(message)
    ? message : 'Delivery check failed. Check provider configuration, device enrollment and network access.');
  process.exitCode = 1;
}
