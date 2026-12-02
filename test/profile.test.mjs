import test from 'node:test';
import assert from 'node:assert/strict';
import { profileCompletion, profileDetails } from '../src/profile-fields.js';
import { districtsByState, indianStates } from '../src/profile-master-data.js';
import { profilePanel } from '../src/profile-ui.js';

test('profile validation accepts structured values and rejects unsafe or invalid values', () => {
  const valid = profileDetails({
    dateOfBirth: '2004-05-12', mobile: '+919876543210', preferredLanguage: 'en',
    percentage: '82.5', pinCode: '575001', emailReminders: 'yes'
  });
  assert.equal(valid.mobile, '+919876543210');
  assert.equal(profileDetails({ mobile: '9876543210' }), null);
  assert.equal(profileDetails({ percentage: '112' }), null);
  assert.equal(profileDetails({ bankAccount: '1234' }), null);
});

test('profile completion only adds category-relevant requirements', () => {
  const base = { name: 'Test User', state: 'Karnataka', district: 'Dakshina Kannada',
    categories: ['student'], details: { dateOfBirth: '2004-05-12', gender: 'Prefer not to disclose',
      preferredLanguage: 'en', occupationStatus: 'Student', domicileState: 'Karnataka',
      residenceType: 'Urban', educationLevel: 'Undergraduate', degree: 'B.Tech.',
      institution: 'Institution not listed', yearOfStudy: '2' } };
  assert.equal(profileCompletion(base), 100);
  assert.equal(profileCompletion({ ...base, categories: ['student', 'farmer'] }) < 100, true);
});

test('location master data contains every state and union territory and dependent Karnataka districts', () => {
  assert.equal(indianStates.length, 36);
  assert.ok(districtsByState.Karnataka.includes('Dakshina Kannada'));
  assert.ok(!districtsByState.Karnataka.includes('Kasaragod'));
});

test('profile panel has separate viewing and editing states with dynamic sections', () => {
  const html = profilePanel({ id: '1', name: 'Test User', email: 'test@example.com',
    email_verified_at: '2026-12-02', categories: ['student', 'farmer'], state: 'Karnataka',
    district: 'Dakshina Kannada', details: {} }, 'en');
  assert.match(html, /id="profile-view"/);
  assert.match(html, /id="profile-form" hidden/);
  assert.match(html, /data-profile-categories="student"/);
  assert.match(html, /data-profile-categories="farmer agricultural-worker"/);
});
