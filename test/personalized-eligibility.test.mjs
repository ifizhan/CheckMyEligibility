import assert from 'node:assert/strict';
import { test } from 'node:test';
import { matchOpportunities } from '../src/personalized-eligibility.js';

const records = [
  { slug: 'pm-usp-csss', kind: 'scholarship', title: 'PM-USP', category_tags: ['student', 'low-income'], application_status: 'open', deadline: '2026-12-31' },
  { slug: 'pm-kisan', kind: 'scheme', title: 'PM-KISAN', category_tags: ['farmer'] },
  { slug: 'generic-women', kind: 'scheme', title: 'Women programme', category_tags: ['women'] }
];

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
  assert.equal(results[0].eligibility_status, 'meets');
  assert.equal(results[0].availability, 'closed');
});

test('women-only opportunities do not match a male beneficiary even if category tags are stale', () => {
  const account = { categories: ['woman'], state: 'Karnataka', details: { gender: 'Male' } };
  assert.equal(matchOpportunities(account, records).results.length, 0);
});
