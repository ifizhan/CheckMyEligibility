import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluateEligibility } from '../src/eligibility.js';

const qualifying = {
  board: 'yes', recent: 'yes', degree: 'yes', recognized: 'yes', income: 'yes', other: 'no'
};

test('all fresh application rules must match for a positive pre-check', () => {
  assert.deepEqual(evaluateEligibility(qualifying), {
    status: 'met', outcomes: Array(6).fill('met')
  });
});

test('an unknown answer is missing rather than a rejection', () => {
  const result = evaluateEligibility({ ...qualifying, income: '' });
  assert.equal(result.status, 'missing');
  assert.equal(result.outcomes[4], 'missing');
});

test('another scholarship fails the pre-check even if another answer is missing', () => {
  const result = evaluateEligibility({ ...qualifying, income: '', other: 'yes' });
  assert.equal(result.status, 'unmet');
  assert.deepEqual(result.outcomes.slice(-2), ['missing', 'unmet']);
});
