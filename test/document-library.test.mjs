import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { documentTicket, ticketLifetime, validDocumentTicket } from '../integrations/document-access.mjs';
import { academicPrompt, academicRecord, documentPlans, documentReadiness } from '../src/document-planning.js';
import { profileDetails } from '../src/profile-fields.js';
import { suggestCertificateDates, suggestDocumentMetadata } from '../integrations/document-screening.mjs';

test('document tickets require the same session, beneficiary, document and purpose until expiry', () => {
  const now = Date.now();
  const session = randomBytes(32).toString('hex');
  const ticket = documentTicket(session, 'child', 'document', 'preview', now);
  assert.ok(validDocumentTicket(ticket, session, 'child', 'document', 'preview', now + ticketLifetime - 1));
  assert.equal(validDocumentTicket(ticket, session, 'child', 'document', 'preview', now + ticketLifetime), false);
  assert.equal(validDocumentTicket(ticket, 'another-session', 'child', 'document', 'preview', now), false);
  assert.equal(validDocumentTicket(ticket, session, 'owner', 'document', 'preview', now), false);
  assert.equal(validDocumentTicket(ticket, session, 'child', 'another-document', 'preview', now), false);
  assert.equal(validDocumentTicket(ticket, session, 'child', 'document', 'download', now), false);
});

test('official new and renewal requirements distinguish document scope, confirmed academic year, and expiry', () => {
  const plan = documentPlans['pm-usp-csss'];
  const [marks, income] = plan.fresh;
  const [renewal] = plan.renewal;
  const today = '2026-12-13';
  const docs = [
    { id: 'sslc', state: 'ready', category: 'marksheet', document_meta: { stage: 'sslc' } },
    { id: 'puc2', state: 'ready', category: 'marksheet', document_meta: { stage: 'puc2' } },
    { id: 'ug', state: 'ready', category: 'marksheet', document_meta: { stage: 'undergraduate', year: '2025-26', period: 'annual' } },
    { state: 'ready', category: 'income', expiry_date: '2026-12-12' }
  ];
  assert.equal(documentReadiness(marks, docs, {}, today).document.id, 'puc2');
  assert.equal(documentReadiness(marks, docs.slice(0, 1), {}, today).status, 'missing');
  assert.equal(documentReadiness(income, docs, {}, today).status, 'expired');
  assert.equal(documentReadiness(renewal, docs, {}, today).status, 'review');
  assert.equal(documentReadiness(renewal, docs, { completedAcademicYear: '2025-26' }, today).document.id, 'ug');
  assert.equal(documentReadiness(documentPlans['pm-kisan'].fresh[0], docs, {}, today).status, 'missing');
  const [photo] = documentPlans['aicte-pragati-technical-degree'].fresh;
  const avatar = { category: 'passport-photo', state: 'ready', media_type: 'image/jpeg', byte_size: 70_000 };
  assert.equal(documentReadiness(photo, [avatar], {}, today).status, 'ready');
  assert.equal(documentReadiness(photo, [{ ...avatar, byte_size: 200_000 }], {}, today).status, 'format');
});

test('academic reviews prompt after the requested date without advancing confirmed stages', () => {
  const date = '2026-12-13';
  assert.equal(academicPrompt({ educationHistory: 'no' }, date), null);
  assert.equal(academicPrompt({}, date), 'history');
  assert.equal(academicPrompt({ educationHistory: 'current', completedClass: '9' }, date), 'sslc');
  assert.equal(academicPrompt({ educationHistory: 'yes', completedStage: 'sslc' }, date), 'puc1');
  assert.equal(academicPrompt({ educationHistory: 'yes', completedStage: 'puc1' }, date), 'puc2');
  const school = { studyStatus: 'current', schoolClass: '8', qualificationCode: 'class-7' };
  assert.equal(academicRecord(school).completedClass, '7');
  assert.equal(academicRecord({ studyStatus: 'current', schoolClass: '8' }).completedClass, undefined);
  assert.equal(academicRecord({ ...school, educationHistory: 'current', completedClass: '8' }).completedClass, '8');
  assert.equal(academicPrompt(academicRecord({ studyStatus: 'past', qualificationCode: 'class-6' }), date), null);
  const confirmation = { educationHistory: 'current', completedStage: 'undergraduate', completedPeriod: 'semester',
    completedTerm: '4', completedAcademicYear: '2025-26', academicProgressStatus: 'waiting', academicReviewOn: '2026-12-14' };
  assert.deepEqual(profileDetails(confirmation), confirmation);
  assert.equal(academicPrompt(confirmation, date), null);
  assert.equal(academicPrompt(confirmation, '2026-12-14'), 'progress');
  assert.equal(confirmation.completedTerm, '4');
});

test('certificate OCR proposes calendar dates without storing or inferring validity', () => {
  const result = suggestCertificateDates('Issue date: 06/08/2026. Expiry date: 06/08/2027.');
  assert.deepEqual(result, { issued: '2026-08-06', expires: '2027-08-06' });
  assert.deepEqual(suggestDocumentMetadata('Academic year: 2025–2026 Semester 4', 'marksheet'),
    { academic: { year: '2025-26', period: 'semester', number: '4' } });
});
