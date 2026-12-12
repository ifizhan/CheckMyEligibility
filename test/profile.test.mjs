import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ageFromDateOfBirth, profileCompletion, profileDetails, validateProfilePayload, validDateOfBirth } from '../src/profile-fields.js';
import { occupationOptions } from '../src/profile-master-data.js';
import { profilePanel } from '../src/profile-ui.js';
import { validateLGDProfileLocation } from '../db/locations.mjs';

test('profile validation accepts structured values and rejects unsafe or invalid values', () => {
  const valid = profileDetails({
    dateOfBirth: '2004-05-12', mobile: '+91 98765 43210', preferredLanguage: 'en',
    percentage: '82.5', pinCode: '575001', emailReminders: 'yes'
  });
  assert.equal(valid.mobile, '9876543210');
  assert.equal(profileDetails({ mobile: '987654321' }), null);
  assert.equal(profileDetails({ mobile: '98765432101' }), null);
  assert.equal(profileDetails({ percentage: '112' }), null);
  assert.equal(profileDetails({ pinCode: '57501' }), null);
  assert.equal(profileDetails({ bankAccount: '1234' }), null);
});

test('date of birth validation rejects today, the future and impossible dates', () => {
  assert.equal(validDateOfBirth('2026-12-01', '2026-12-02'), true);
  assert.equal(validDateOfBirth('2026-12-02', '2026-12-02'), false);
  assert.equal(validDateOfBirth('2026-12-03', '2026-12-02'), false);
  assert.equal(validDateOfBirth('2026-02-30', '2026-12-02'), false);
  assert.equal(ageFromDateOfBirth('2008-12-03', '2026-12-02'), 17);
  assert.equal(ageFromDateOfBirth('2008-12-02', '2026-12-02'), 18);
});

test('profile validation returns exact required and age-occupation errors', () => {
  const base = { name: 'Student User', state: 'Karnataka', district: 'Dakshina Kannada', categories: ['student'],
    details: { dateOfBirth: '2010-05-12', gender: 'Prefer not to disclose', mobile: '9876543210', preferredLanguage: 'en', country: 'India', occupationTypes: 'school-student', educationLevel: 'Secondary education' } };
  assert.deepEqual(validateProfilePayload(base, '2026-12-02'), []);
  assert.deepEqual(validateProfilePayload({ ...base, details: { ...base.details, dateOfBirth: '2026-12-02' } }, '2026-12-02')[0],
    { field: 'dateOfBirth', code: 'invalid_date_of_birth' });
  assert.deepEqual(validateProfilePayload({ ...base, categories: ['farmer'], details: { ...base.details, dateOfBirth: '2015-01-01', occupationTypes: 'farmer', farmerType: 'Landowning Farmer' } }, '2026-12-02').at(-1),
    { field: 'occupationTypes', code: 'age_occupation_mismatch' });
});

test('profile completion only adds category-relevant requirements', () => {
  const base = { name: 'Test User', state: 'Karnataka', district: 'Dakshina Kannada',
    categories: ['student'], details: { dateOfBirth: '2004-05-12', gender: 'Prefer not to disclose', mobile: '9876543210', country: 'India',
      preferredLanguage: 'en', occupationStatus: 'Student', domicileState: 'Karnataka',
      residenceType: 'Urban', educationLevel: 'Undergraduate', degree: 'B.Tech.',
      institution: 'Institution not listed', yearOfStudy: '2' } };
  assert.equal(profileCompletion(base), 100);
  assert.equal(profileCompletion({ ...base, categories: ['student', 'farmer'] }) < 100, true);
});

test('profile validator rejects contradictory work states and under-14 adult work', () => {
  const base = { name: 'Test child', state: 'Karnataka', district: 'Dakshina Kannada', categories: ['student'], details: {
    dateOfBirth: '2018-01-01', gender: 'Prefer not to disclose', mobile: '9876543210', preferredLanguage: 'en', country: 'India',
    occupationTypes: 'school-student|farmer', educationLevel: 'Primary education', farmerType: 'Member of a Farming Household'
  } };
  assert.ok(validateProfilePayload(base, '2026-12-02').some(error => error.code === 'age_occupation_mismatch'));
  const inconsistent = { ...base, details: { ...base.details, dateOfBirth: '2000-01-01', occupationTypes: 'farmer|not-working' } };
  assert.ok(validateProfilePayload(inconsistent, '2026-12-02').some(error => error.code === 'contradictory_occupation'));
});

test('age-inappropriate education requires explicit review confirmation', () => {
  const profile = { name: 'Child', state: 'Karnataka', district: 'Dakshina Kannada', categories: ['student'], details: {
    dateOfBirth: '2023-01-01', gender: 'Prefer not to disclose', mobile: '9876543210', preferredLanguage: 'en', country: 'India',
    occupationTypes: 'preschool-child', educationLevel: 'Undergraduate'
  } };
  assert.ok(validateProfilePayload(profile, '2026-12-02').some(error => error.code === 'age_education_mismatch'));
  assert.ok(!validateProfilePayload({ ...profile, details: { ...profile.details, educationReview: 'yes' } }, '2026-12-02').some(error => error.code === 'age_education_mismatch'));
});

test('a farming-household child is not classified as an independent farmer', () => {
  const profile = { name: 'Teen', state: 'Karnataka', district: 'Dakshina Kannada', categories: ['citizen'], details: {
    dateOfBirth: '2012-01-01', gender: 'Prefer not to disclose', mobile: '9876543210', preferredLanguage: 'en', country: 'India',
    occupationTypes: 'school-student|farming-family', educationLevel: 'Secondary education'
  } };
  assert.deepEqual(validateProfilePayload(profile, '2026-12-02'), []);
  assert.ok(!profile.categories.includes('farmer'));
});

test('LGD data includes every state and union territory with valid district and subdistrict parents', () => {
  const data = JSON.parse(readFileSync(new URL('../datasets/lgd-locations.json', import.meta.url)));
  assert.equal(data.states.length, 36);
  assert.equal(data.districts.length, 790);
  assert.equal(data.subdistricts.length, 7112);
  const states = new Set(data.states.map(([code]) => code));
  const districts = new Map(data.districts.map(([code, , state]) => [code, state]));
  assert.ok(data.districts.every(([, , state]) => states.has(state)));
  assert.ok(data.subdistricts.every(([, , district, state]) => districts.get(district) === state));
  assert.deepEqual(data.subdistricts.filter(([, , district]) => district === '534').map(([code]) => code).sort(),
    ['5561', '5562', '5563', '5564', '5565', '7102', '7104', '7197', '7198']);
  assert.ok(occupationOptions.some(([key]) => key === 'construction-worker'));
});

test('server-side LGD validator rejects mismatched district and taluk parent selections', () => {
  assert.equal(validateLGDProfileLocation({ state: 'Karnataka', district: 'Dakshina Kannada', taluk: 'Puttur' }), null);
  assert.deepEqual(validateLGDProfileLocation({ state: 'Kerala', district: 'Dakshina Kannada', taluk: 'Puttur' }), { field: 'district', code: 'invalid_district' });
  assert.deepEqual(validateLGDProfileLocation({ state: 'Karnataka', district: 'Dakshina Kannada', taluk: 'Bengaluru' }), { field: 'taluk', code: 'invalid_taluk' });
});

test('profile panel has separate viewing and editing states with dynamic sections', () => {
  const html = profilePanel({ id: '1', name: 'Test User', email: 'test@example.com',
    email_verified_at: '2026-12-02', categories: ['student', 'farmer'], state: 'Karnataka',
    district: 'Dakshina Kannada', details: {} }, 'en');
  assert.match(html, /id="profile-view"/);
  assert.match(html, /id="profile-form" hidden/);
  assert.match(html, /data-profile-categories="student"/);
  assert.match(html, /data-profile-categories="farmer agricultural-worker"/);
  assert.match(html, /Adjust and crop photo/);
  assert.match(html, /id="profile-photo-canvas"/);
  assert.match(html, /We use these answers to match you with scholarships and government schemes/);
  assert.match(html, /name="name" value="Test User"/);
  assert.doesNotMatch(html, /name="occupationStatus"/);
});
