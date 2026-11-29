import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluateEligibility } from '../src/eligibility.js';
import { evaluateRules } from '../src/eligibility-rules.js';
import { daadRules, erasmusRules, erasmusSection } from '../src/daad-eligibility.js';

const qualifying = {
  board: 'yes', recent: 'yes', degree: 'yes', recognized: 'yes', income: 'yes', other: 'no'
};

test('DAAD screening distinguishes missing and unmet experience from matching criteria', () => {
  const answers = { country: 'yes', degree: 'yes', results: 'yes' };
  assert.equal(evaluateRules(daadRules.conditions, answers).status, 'missing');
  assert.equal(evaluateRules(daadRules.conditions, { ...answers, experience: 'no' }).status, 'unmet');
  assert.equal(evaluateRules(daadRules.conditions, { ...answers, experience: 'yes' }).status, 'met');
});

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

test('Erasmus checks distinguish missing answers from unmet requirements and render Kannada', () => {
  assert.equal(evaluateRules(erasmusRules.conditions, { degree: 'yes' }).status, 'missing');
  assert.equal(evaluateRules(erasmusRules.conditions, { degree: 'yes', completion: 'no' }).status, 'unmet');
  assert.equal(evaluateRules(erasmusRules.conditions, { degree: 'yes', completion: 'yes' }).status, 'met');
  assert.match(erasmusSection('kn'), /[\u0C80-\u0CFF]/u);
});
