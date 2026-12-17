import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { phishingScore, urlFeatures } from '../ml/url-features.mjs';
import model from '../ml/model.json' with { type: 'json' };
import { once } from 'node:events';
import app, { analyze } from '../api/scam.mjs';

let server;
let endpoint;
test('the trained model adds a secondary warning to a synthetic high-scoring URL', () => {
  const input = 'https://apply-449922-example.org/a/b/c/d?x=' + 'a%30'.repeat(40);
  assert.ok(phishingScore(urlFeatures(new URL(input)), model.weights) >= model.threshold);
  const result = analyze('url', input);
  assert.match(result.warnings.join(' '), /training data/);
});
before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  endpoint = 'http://127.0.0.1:' + server.address().port + '/api/scam';
});
after(() => new Promise(resolve => server.close(resolve)));

test('known HTTPS hostname does not imply certificate or content validation', () => {
  const report = analyze('url', 'https://scholarships.gov.in/');
  assert.equal(report.category, 'Verified Official Source');
  assert.match(report.checks[0], /certificate was not inspected/);
});

test('hostname suffix cannot impersonate an official portal', () => {
  const report = analyze('url', 'https://scholarships.gov.in.example.org/');
  assert.equal(report.category, 'Suspicious Website');
  assert.equal(report.host, 'scholarships.gov.in.example.org');
});

test('unknown HTTPS hostname remains unverified', () => {
  assert.equal(analyze('url', 'https://example.org/').category, 'Unable to Verify');
});

test('message analysis reports OTP requests without echoing the submitted text', async () => {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind: 'message', value: 'Send your OTP 123456 to claim a scholarship' })
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const report = await response.json();
  assert.equal(report.category, 'Dangerous Request in Message');
  assert.doesNotMatch(JSON.stringify(report), /123456/);
});

test('hybrid scam screening distinguishes local signals, known threats, and reputation failures', () => {
  const cases = [
    ['https://scholarships.gov.in', 'unchecked', false, 'official'],
    ['https://pmkisan.gov.in', 'unchecked', false, 'official'],
    ['https://education.gov.in', 'unchecked', false, 'official'],
    ['https://example.org', 'clear', false, 'clear'],
    ['https://example.org', 'unavailable', null, 'unknown'],
    ['https://example.org', 'unchecked', null, 'unknown'],
    ['https://scholarship.gov.in', 'unavailable', true, 'suspicious'],
    ['https://scholarships.gov.in.example.org', 'clear', true, 'suspicious'],
    ['https://example.org/?redirect=https%3A%2F%2Fexample.net', 'unchecked', true, 'suspicious'],
    ['https://example.net', 'matched', true, 'dangerous'],
    ['https://example.org', 'clear', true, 'clear'],
    ['http://example.net', 'unchecked', false, 'suspicious']
  ];
  const totals = { tp: 0, tn: 0, fp: 0, fn: 0, undetermined: 0 };
  for (const [address, reputation, expectedAlert, result] of cases) {
    const report = analyze('url', address, reputation);
    assert.equal(report.status, result, address);
    const alert = ['suspicious', 'dangerous'].includes(report.status);
    totals[expectedAlert === null ? 'undetermined' : expectedAlert ? (alert ? 'tp' : 'fn') : (alert ? 'fp' : 'tn')]++;
  }
  assert.deepEqual(totals, { tp: 4, tn: 4, fp: 1, fn: 1, undetermined: 2 });
  assert.match(analyze('message', 'ಒಟಿಪಿ ಕಳುಹಿಸಿ', 'unchecked', 'kn').explanation, /ಹಣ/);
});

test('unsupported URL protocols are rejected by the REST API', async () => {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind: 'url', value: 'file:///example' })
  });
  assert.equal(response.status, 400);
});
