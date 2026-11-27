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
  assert.equal(report.category, 'No Known Warning Detected');
  assert.match(report.checks[0], /certificate was not inspected/);
});

test('hostname suffix cannot impersonate an official portal', () => {
  const report = analyze('url', 'https://scholarships.gov.in.example.org/');
  assert.equal(report.category, 'Suspicious — Proceed with Caution');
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
  assert.equal(report.category, 'High Risk — Potential Scam');
  assert.doesNotMatch(JSON.stringify(report), /123456/);
});

test('unsupported URL protocols are rejected by the REST API', async () => {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind: 'url', value: 'file:///example' })
  });
  assert.equal(response.status, 400);
});
