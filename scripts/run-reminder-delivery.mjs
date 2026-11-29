import { connectDatabase } from '../db/neon.mjs';
import { firebaseCredentials, sendReminderPush, sendReminderSms, sendReminderEmail, reminderMessage } from '../integrations/reminder-delivery.mjs';
import { deliverDueReminders } from '../integrations/reminder-worker.mjs';

const env = process.env;
const channel = process.argv[2];
const pilot = env.REMINDER_PILOT_ACCOUNT_ID;
try {
  if (!['sms', 'push', 'email'].includes(channel)) throw new Error('Choose sms, push or email');
  if (channel === 'sms' && env.REMINDER_SMS_ENABLED !== 'yes') {
    console.log('SMS disabled. DLT registration is pending.');
    process.exit(0);
  }
  if (env.REMINDER_PILOT_CONSENT !== 'yes' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(pilot ?? '')) {
    console.log('Delivery disabled: no consenting pilot account configured.');
  } else {
    const needed = channel === 'sms'
      ? ['MSG91_AUTH_KEY', 'MSG91_TEMPLATE_ID', 'MSG91_TEST_PHONE']
      : channel === 'push' ? ['GOOGLE_APPLICATION_CREDENTIALS'] : ['RESEND_API_KEY', 'RESEND_FROM'];
    const missing = needed.filter(name => !env[name]?.trim());
    if (missing.length) {
      console.log('Delivery disabled: missing ' + missing.join(', '));
      process.exitCode = 1;
    } else {
      const sql = connectDatabase();
      const [account] = await sql`SELECT id, email FROM public.app_accounts WHERE id = ${pilot} AND email_verified_at IS NOT NULL`;
      if (!account) throw new Error('Pilot account unavailable');
      const devices = channel === 'push' ? await sql`
        SELECT token FROM public.push_devices WHERE account_id = ${pilot} ORDER BY last_seen_at DESC LIMIT 5
      ` : [];
      if (channel === 'push' && !devices.length) throw new Error('No consenting push device');
      const firebase = channel === 'push' ? await firebaseCredentials(env.GOOGLE_APPLICATION_CREDENTIALS) : null;
      const variables = channel === 'sms' ? JSON.parse(env.MSG91_TEST_VARIABLES || '{}') : null;
      const counts = await deliverDueReminders(sql, pilot, channel, reminder => {
        const message = reminderMessage(env.REMINDER_PILOT_LANGUAGE, reminder.title);
        if (channel === 'sms') return sendReminderSms({ authKey: env.MSG91_AUTH_KEY, templateId: env.MSG91_TEMPLATE_ID, phone: env.MSG91_TEST_PHONE, variables });
        if (channel === 'email') return sendReminderEmail({ apiKey: env.RESEND_API_KEY, from: env.RESEND_FROM, email: account.email, ...message });
        return Promise.all(devices.map(device => sendReminderPush({ ...firebase, deviceToken: device.token,
          validateOnly: false, body: message.body })));
      });
      console.log(JSON.stringify(counts));
      if (counts.uncertain) process.exitCode = 1;
    }
  }
} catch {
  console.error('Reminder worker stopped. Check its channel, pilot configuration and database access.');
  process.exitCode = 1;
}
