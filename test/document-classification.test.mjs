import assert from 'node:assert/strict';
import { test } from 'node:test';
import { screeningVerdict } from '../integrations/document-screening.mjs';

test('local classifier supports income certificate variants and distinguishes mismatch from uncertainty', () => {
  assert.equal(screeningVerdict('Certificate of annual income issued by the revenue department', 'income'), 'passed');
  assert.equal(screeningVerdict('ಕರ್ನಾಟಕ ಸರ್ಕಾರ ಆದಾಯ ಪ್ರಮಾಣ ಪತ್ರ ಕಂದಾಯ ಇಲಾಖೆ', 'income'), 'passed');
  assert.equal(screeningVerdict('Government birth certificate issued by the registration department', 'income'), 'document_mismatch');
  assert.equal(screeningVerdict('Government office document with no recognizable certificate heading', 'income'), 'document_uncertain');
  assert.equal(screeningVerdict('Income certificate with an Aadhaar card attached', 'income'), 'prohibited');
  assert.equal(screeningVerdict('blur', 'income'), 'unreadable');
});
