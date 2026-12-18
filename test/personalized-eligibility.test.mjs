import assert from 'node:assert/strict';
import { test } from 'node:test';
import { availability, matchOpportunities } from '../src/personalized-eligibility.js';

const records = [
  { slug: 'pm-usp-csss', kind: 'scholarship', title: 'PM-USP', category_tags: ['student', 'low-income'], application_status: 'open', deadline: '2026-12-31' },
  { slug: 'pm-kisan', kind: 'scheme', title: 'PM-KISAN', category_tags: ['farmer'], application_status: 'open', rolling_confirmed: 'true' },
  { slug: 'generic-women', kind: 'scheme', title: 'Women programme', category_tags: ['women'], application_status: 'open', rolling_confirmed: 'true' }
].map(record => ({ ...record, last_verified_on: '2026-12-01', source_url: 'https://example.gov.in/' }));

test('different verified profile facts produce different personalized results', () => {
  const student = { categories: ['student'], state: 'Karnataka', details: { annualIncome: '300000', educationLevel: 'Undergraduate degree', yearOfStudy: '1' } };
  const farmer = { categories: ['farmer'], state: 'Karnataka', details: { landOwnership: 'Owner' } };
  const studentResults = matchOpportunities(student, records, { answers: { boardTop80: 'yes', recognizedInstitution: 'yes', receivesOtherScholarship: 'no' }, today: '2026-12-02' });
  const farmerResults = matchOpportunities(farmer, records, { answers: { pmKisanExcluded: 'no' }, today: '2026-12-02' });
  assert.equal(studentResults.results[0].slug, 'pm-usp-csss');
  assert.equal(studentResults.results[0].eligibility_status, 'meets');
  assert.equal(farmerResults.results[0].slug, 'pm-kisan');
  assert.equal(farmerResults.results[0].eligibility_status, 'meets');
});

test('category relevance never becomes a fabricated eligibility decision', () => {
  const account = { categories: ['woman'], state: 'Karnataka', details: { gender: 'Female' } };
  const { results } = matchOpportunities(account, records, { today: '2026-12-02' });
  assert.equal(results[0].slug, 'generic-women');
  assert.equal(results[0].eligibility_status, 'information-needed');
  assert.equal(results[0].rule_based, false);
});

test('eligibility and application availability remain separate', () => {
  const account = { categories: ['student'], state: 'Karnataka', details: { annualIncome: '300000', educationLevel: 'Undergraduate degree', yearOfStudy: '1' } };
  const closed = [{ ...records[0], application_status: 'closed', deadline: '2026-11-30' }];
  const { results } = matchOpportunities(account, closed, { answers: { boardTop80: 'yes', recognizedInstitution: 'yes', receivesOtherScholarship: 'no' }, today: '2026-12-02' });
  assert.deepEqual(results, []);
});

test('recommendations require a verified open window and exclude renewal-only records', () => {
  const today = '2026-12-18';
  const record = records[0];
  assert.equal(availability(record, today), 'open');
  assert.equal(availability({ ...record, deadline: '2026-12-17' }, today), 'closed');
  assert.equal(availability({ ...record, opens_on: '2026-12-19' }, today), 'upcoming');
  assert.equal(availability({ ...record, application_status: null }, today), 'verify');
  assert.equal(availability({ ...record, application_type: 'renewal-only' }, today), 'renewal-only');
  assert.equal(availability({ ...record, deadline: null }, today), 'verify');
  assert.equal(availability({ ...record, last_verified_on: '2026-10-01' }, today), 'verify');
  assert.equal(availability({ ...record, deadline: '2026-12-18' }, today), 'open');
});

test('women-only opportunities do not match a male beneficiary even if category tags are stale', () => {
  const account = { categories: ['woman'], state: 'Karnataka', details: { gender: 'Male' } };
  assert.equal(matchOpportunities(account, records).results.length, 0);
});

test('Pragati checks the relevant programme and confirms a match after missing answers', () => {
  const degree = { ...records[0], slug: 'aicte-pragati-technical-degree', category_tags: ['student', 'women'] };
  const diploma = { ...degree, slug: 'aicte-pragati-technical-diploma' };
  const account = { categories: ['student'], details: { gender: 'Female', educationLevel: 'Undergraduate',
    yearOfStudy: '1st year', annualIncome: '800000', incomeCertificate: 'yes' } };
  const today = '2026-12-18';
  const pending = matchOpportunities(account, [degree, diploma], { today });
  assert.deepEqual(pending.results.map(item => [item.slug, item.eligibility_status]), [[degree.slug, 'may-qualify']]);
  assert.deepEqual(pending.questions.map(item => item.key), ['pragatiApprovedCourse', 'pragatiFamilyLimit', 'pragatiGap', 'pragatiOtherAid']);
  const answers = { pragatiApprovedCourse: 'yes', pragatiFamilyLimit: 'yes', pragatiGap: 'yes', pragatiOtherAid: 'no' };
  assert.equal(matchOpportunities(account, [degree], { today, answers }).results[0].eligibility_status, 'meets');
  for (const details of [{ annualIncome: '800001' }, { yearOfStudy: '2', educationLevel: 'Undergraduate' }]) {
    const result = matchOpportunities({ ...account, details: { ...account.details, ...details } }, [degree],
      { today, answers: { ...answers, pragatiEntry: 'no' } });
    assert.deepEqual(result.results, []);
  }
});
