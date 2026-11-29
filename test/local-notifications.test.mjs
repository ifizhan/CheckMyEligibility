import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildLocalNotifications } from '../src/local-notifications.js';

test('Android reminder schedule is deterministic and excludes past reminders', () => {
  const reminders = [
    { slug: 'future-award', title: 'Future Award', kind: 'deadline-five', reminder_on: '2027-01-10' },
    { slug: 'past-award', title: 'Past Award', kind: 'deadline-two', reminder_on: '2026-01-10' }
  ];
  const now = new Date(2026, 10, 29, 12, 0, 0);
  const first = buildLocalNotifications(reminders, 'en', now);
  const second = buildLocalNotifications(reminders, 'en', now);
  assert.equal(first.length, 1);
  assert.equal(first[0].id, second[0].id);
  assert.match(first[0].body, /Five days/);
  assert.equal(first[0].schedule.at.getHours(), 9);
  assert.equal(first[0].extra.route, '#library');
});

test('Android reminders support Kannada content', () => {
  const [notification] = buildLocalNotifications([
    { slug: 'future-award', title: 'ವಿದ್ಯಾರ್ಥಿವೇತನ', kind: 'deadline-two', reminder_on: '2027-01-10' }
  ], 'kn', new Date(2026, 10, 29));
  assert.match(notification.title, /ಜ್ಞಾಪನೆ/);
  assert.match(notification.body, /ಎರಡು/);
});
