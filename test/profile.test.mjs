import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ageDisplay, ageFromDateOfBirth, occupationAllowed, occupationIssue, profileCompletion, profileDetails, validateProfilePayload, validDateOfBirth } from '../src/profile-fields.js';
import { educationContext, qualificationsFor, suggestedQualification } from '../src/education-profile.js';
import { occupationOptions } from '../src/profile-master-data.js';
import { profilePanel } from '../src/profile-ui.js';
import { validateLGDProfileLocation } from '../db/locations.mjs';

test('a 15-year-old can select School Student but cannot also select Government Employee', () => {
  assert.equal(occupationAllowed('school-student', 15), true);
  assert.equal(occupationAllowed('government-employee', 15), false);
  assert.equal(occupationIssue(['school-student', 'government-employee'], 15), 'age_occupation_mismatch');
  assert.equal(occupationAllowed('government-employee', 18), true);
});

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

test('date of birth validation accepts newborns and rejects future and impossible dates', () => {
  assert.equal(validDateOfBirth('2026-12-01', '2026-12-02'), true);
  assert.equal(validDateOfBirth('2026-12-02', '2026-12-02'), true);
  assert.equal(validDateOfBirth('2026-12-03', '2026-12-02'), false);
  assert.equal(validDateOfBirth('2026-02-30', '2026-12-02'), false);
  assert.equal(ageFromDateOfBirth('2008-12-03', '2026-12-02'), 17);
  assert.equal(ageFromDateOfBirth('2008-12-02', '2026-12-02'), 18);
  assert.equal(ageDisplay('2026-12-02', 'en', '2026-12-02'), '0 days');
  assert.equal(ageDisplay('2026-06-02', 'en', '2026-12-02'), '6 months');
});

test('profile validation returns exact required and age-occupation errors', () => {
  const base = { name: 'Student User', state: 'Karnataka', district: 'Dakshina Kannada', categories: ['student'],
    details: { dateOfBirth: '2010-05-12', gender: 'Prefer not to disclose', mobile: '9876543210', preferredLanguage: 'en', country: 'India', occupationTypes: 'school-student', educationLevel: 'Secondary education' } };
  assert.deepEqual(validateProfilePayload(base, '2026-12-02'), []);
  assert.deepEqual(validateProfilePayload({ ...base, details: { ...base.details, dateOfBirth: '2026-12-03' } }, '2026-12-02')[0],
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

test('the review option cannot override impossible age and programme combinations', () => {
  const profile = { name: 'Child', state: 'Karnataka', district: 'Dakshina Kannada', categories: ['student'], details: {
    dateOfBirth: '2023-01-01', gender: 'Prefer not to disclose', mobile: '9876543210', preferredLanguage: 'en', country: 'India',
    occupationTypes: 'preschool-child', educationLevel: 'Undergraduate'
  } };
  assert.ok(validateProfilePayload(profile, '2026-12-02').some(error => error.code === 'age_education_mismatch'));
  assert.ok(validateProfilePayload({ ...profile, details: { ...profile.details, educationReview: 'yes' } }, '2026-12-02').some(error => error.code === 'age_education_mismatch'));
  const earlyPrimary = { ...profile, details: { ...profile.details, dateOfBirth: '2021-10-01', occupationTypes: 'school-student',
    educationLevel: 'Primary education', studyStatus: 'current', schoolClass: '1', educationReview: 'yes' } };
  assert.deepEqual(validateProfilePayload(earlyPrimary, '2026-12-02'), []);
});

test('a farming-household child is not classified as an independent farmer', () => {
  const profile = { name: 'Teen', state: 'Karnataka', district: 'Dakshina Kannada', categories: ['citizen'], details: {
    dateOfBirth: '2012-01-01', gender: 'Prefer not to disclose', mobile: '9876543210', preferredLanguage: 'en', country: 'India',
    occupationTypes: 'school-student|farming-family', educationLevel: 'Secondary education'
  } };
  assert.deepEqual(validateProfilePayload(profile, '2026-12-02'), []);
  assert.ok(!profile.categories.includes('farmer'));
});

test('age, class and grading policies follow the confirmed education record', () => {
  const today = '2026-12-17';
  const base = { name: 'Beneficiary', state: 'Karnataka', district: 'Dakshina Kannada', categories: ['student'], details: {
    dateOfBirth: '2012-06-01', gender: 'Prefer not to disclose', mobile: '9876543210',
    preferredLanguage: 'en', country: 'India', occupationTypes: 'school-student'
  } };
  const details = { ...base.details, studyStatus: 'current', educationLevel: 'Primary education', schoolBoard: 'karnataka', schoolClass: '5' };
  const check = (details, categories = base.categories) => validateProfilePayload({ ...base, details, categories }, today);
  assert.deepEqual(check(details), []);
  assert.deepEqual(educationContext(details, 14).classes, [1, 2, 3, 4, 5]);
  assert.equal(suggestedQualification(details, 14), 'class-4');
  assert.ok(qualificationsFor(details, 14).includes('class-5'));
  assert.ok(!qualificationsFor(details, 14).includes('class-9'));
  assert.deepEqual(check({ ...details, qualificationCode: 'class-5' }), []);
  assert.equal(check({ ...details, schoolClass: '9' })[0].code, 'invalid_school_class');
  assert.equal(check({ ...details, gradingFormat: 'cgpa', cgpa: '8' })[0].code, 'invalid_grading_format');
  assert.equal(check({ ...details, gradingFormat: 'marks', marksObtained: '501', maximumMarks: '500' })[0].code, 'invalid_marks');
  const highSchool = { ...details, educationLevel: 'Secondary education', schoolClass: '8' };
  assert.deepEqual(check(highSchool), []);
  assert.equal(check({ ...highSchool, schoolBoard: 'cbse' })[0].code, 'invalid_school_class');
  const infant = { ...base.details, dateOfBirth: today, mobile: '', occupationTypes: 'infant', studyStatus: 'never' };
  assert.deepEqual(check(infant, ['citizen']), []);
  assert.deepEqual(check({ ...infant, dateOfBirth: '2026-06-17' }, ['citizen']), []);
  assert.ok(check({ ...infant, studyStatus: 'current', educationLevel: 'Undergraduate', educationReview: 'yes' }, ['citizen']).some(issue => issue.code === 'age_education_mismatch'));
  assert.deepEqual(check({ ...base.details, dateOfBirth: '2023-05-10', occupationTypes: 'preschool-child',
    studyStatus: 'current', educationLevel: 'Pre-primary education' }), []);
  assert.deepEqual(check({ ...details, dateOfBirth: '2019-08-10', schoolClass: '2' }), []);
  assert.deepEqual(check({ ...highSchool, schoolClass: '10', qualificationCode: 'class-9' }), []);
  assert.deepEqual(check({ ...base.details, dateOfBirth: '2009-08-10', occupationTypes: 'college-student',
    studyStatus: 'current', educationLevel: 'PUC or Class 11-12', schoolClass: '11', schoolBoard: 'karnataka',
    qualificationCode: 'class-10', gradingFormat: 'waiting' }), []);
  for (const level of ['Undergraduate', 'Diploma', 'ITI']) {
    const higher = { ...base.details, dateOfBirth: '2003-06-01', occupationTypes: 'college-student', studyStatus: 'current',
      educationLevel: level, academicStructure: 'annual', gradingFormat: 'sgpa', sgpa: '8', sgpaScale: '10' };
    assert.deepEqual(check(higher), []);
    assert.equal(check({ ...higher, sgpa: '11' })[0].code, 'invalid_grading_scale');
  }
  const graduate = { ...base.details, dateOfBirth: '2001-06-01', occupationTypes: 'college-student', studyStatus: 'current',
    educationLevel: 'Undergraduate', gradingFormat: 'cgpa', cgpa: '6.5', cgpaScale: '7' };
  assert.deepEqual(check(graduate), []);
  const farmer = { ...base.details, dateOfBirth: '1980-06-01', occupationTypes: 'farmer', farmerType: 'Landowning Farmer' };
  assert.deepEqual(check({ ...farmer, studyStatus: 'never' }, ['farmer']), []);
  assert.deepEqual(check({ ...farmer, studyStatus: 'past', qualificationCode: 'class-6' }, ['farmer']), []);
  assert.deepEqual(check({ ...farmer, occupationTypes: 'retired|not-working', studyStatus: 'past' }, ['senior']), []);
  assert.deepEqual(check({ ...farmer, occupationTypes: 'school-not-attending', studyStatus: 'break', qualificationCode: 'class-6' }, ['citizen']), []);
  assert.deepEqual(check({ ...farmer, occupationTypes: 'daily-wage-worker', studyStatus: 'never' }, ['labourer']), []);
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
  assert.match(html, /profile-section profile-education/);
  assert.match(html, /data-profile-categories="farmer agricultural-worker"/);
  assert.match(html, /Adjust and crop photo/);
  assert.match(html, /id="profile-photo-canvas"/);
  assert.match(html, /We use these answers to match you with scholarships and government schemes/);
  assert.match(html, /name="name" value="Test User"/);
  assert.doesNotMatch(html, /name="occupationStatus"/);
});
