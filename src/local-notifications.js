import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const enabledKey = 'cme-local-reminders-enabled';
const scheduledKey = 'cme-local-reminder-ids';
const channelId = 'deadline-reminders';

function stableId(value) {
  let hash = 2166136261;
  for (const character of value) {
    hash ^= character.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 2147483646 + 1;
}

function notificationTime(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const [year, month, day] = date.split('-').map(Number);
  const result = new Date(year, month - 1, day, 9, 0, 0, 0);
  return Number.isNaN(result.getTime()) ? null : result;
}

export function buildLocalNotifications(reminders, language = 'en', now = new Date()) {
  const labels = language === 'kn' ? {
    title: 'ಚೆಕ್ ಮೈ ಎಲಿಜಿಬಿಲಿಟಿ ಜ್ಞಾಪನೆ',
    'deadline-five': 'ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಇನ್ನೂ ಐದು ದಿನಗಳಿವೆ',
    'deadline-two': 'ಅರ್ಜಿ ಸಲ್ಲಿಸಲು ಇನ್ನೂ ಎರಡು ದಿನಗಳಿವೆ',
    personal: 'ನೀವು ಆಯ್ಕೆ ಮಾಡಿದ ಅರ್ಜಿ ಜ್ಞಾಪನೆ'
  } : {
    title: 'Check My Eligibility reminder',
    'deadline-five': 'Five days remain before the application deadline',
    'deadline-two': 'Two days remain before the application deadline',
    personal: 'Your selected application reminder'
  };
  return reminders.flatMap(reminder => {
    const at = notificationTime(reminder.reminder_on);
    if (!at || at <= now || !labels[reminder.kind]) return [];
    return [{
      id: stableId([reminder.slug, reminder.kind, reminder.reminder_on].join(':')),
      title: labels.title,
      body: `${reminder.title}: ${labels[reminder.kind]}.`,
      schedule: { at, allowWhileIdle: true },
      channelId,
      extra: { source: 'check-my-eligibility', route: '#library', slug: reminder.slug }
    }];
  });
}

export function localNotificationsAvailable() {
  return Capacitor.getPlatform() === 'android';
}

export function localNotificationsEnabled() {
  return localNotificationsAvailable() && localStorage.getItem(enabledKey) === 'yes';
}

async function createReminderChannel() {
  await LocalNotifications.createChannel({
    id: channelId,
    name: 'Application deadlines',
    description: 'Scholarship and government scheme deadline reminders',
    importance: 4,
    visibility: 1,
    vibration: true
  });
}

export async function enableLocalNotifications() {
  if (!localNotificationsAvailable()) return false;
  let permission = await LocalNotifications.checkPermissions();
  if (permission.display !== 'granted') permission = await LocalNotifications.requestPermissions();
  if (permission.display !== 'granted') return false;
  await createReminderChannel();
  localStorage.setItem(enabledKey, 'yes');
  return true;
}

export async function syncLocalNotifications(reminders, language = 'en') {
  if (!localNotificationsEnabled()) return { enabled: false, scheduled: 0 };
  const previous = JSON.parse(localStorage.getItem(scheduledKey) || '[]')
    .filter(id => Number.isInteger(id) && id > 0)
    .map(id => ({ id }));
  if (previous.length) await LocalNotifications.cancel({ notifications: previous });
  await createReminderChannel();
  const notifications = buildLocalNotifications(reminders, language);
  if (notifications.length) await LocalNotifications.schedule({ notifications });
  localStorage.setItem(scheduledKey, JSON.stringify(notifications.map(item => item.id)));
  return { enabled: true, scheduled: notifications.length };
}

export async function sendLocalNotificationTest(language = 'en') {
  if (!localNotificationsEnabled()) return false;
  await createReminderChannel();
  const id = stableId('check-my-eligibility:notification-test');
  await LocalNotifications.cancel({ notifications: [{ id }] });
  await LocalNotifications.schedule({ notifications: [{
    id,
    title: language === 'kn' ? 'ಚೆಕ್ ಮೈ ಎಲಿಜಿಬಿಲಿಟಿ ಪರೀಕ್ಷೆ' : 'Check My Eligibility test',
    body: language === 'kn' ? 'ಆಂಡ್ರಾಯ್ಡ್ ಜ್ಞಾಪನೆಗಳು ಸರಿಯಾಗಿ ಕೆಲಸ ಮಾಡುತ್ತಿವೆ.' : 'Android deadline reminders are working.',
    schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true },
    channelId,
    extra: { source: 'check-my-eligibility', route: '#library' }
  }] });
  return true;
}

export async function bindLocalNotificationNavigation() {
  if (!localNotificationsAvailable()) return;
  await LocalNotifications.addListener('localNotificationActionPerformed', event => {
    location.hash = event.notification.extra?.route === '#library' ? '#library' : '#home';
  });
}
