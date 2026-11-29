import assert from 'node:assert/strict';
import { test } from 'node:test';
import { approvedSourceUrl, checkSource } from '../integrations/source-monitor.mjs';

const source = {
  host: 'provider.example', collection_method: 'head-monitor', automation_approved: true,
  permission_reference: 'Test permission', monitor_url: 'https://provider.example/scholarship'
};

test('monitor skips manual sources and rejects a mismatched or credentialed URL', () => {
  assert.equal(approvedSourceUrl({ ...source, automation_approved: false }), null);
  assert.throws(() => approvedSourceUrl({ ...source, monitor_url: 'https://other.example/scholarship' }));
  assert.throws(() => approvedSourceUrl({ ...source, monitor_url: 'https://name@provider.example/scholarship' }));
});

test('monitor flags a changed validator and records a failed check', async () => {
  const url = approvedSourceUrl(source);
  const result = await checkSource(url, { etag: '"old"', lastModified: null }, { request: async (_, options) => {
    assert.equal(options.method, 'HEAD');
    assert.equal(options.redirect, 'error');
    return new Response(null, { headers: { etag: '"new"' } });
  } });
  assert.equal(result.status, 'review');
  assert.equal((await checkSource(url, {}, { request: async () => { throw Error('Unavailable'); } })).status, 'failed');
});

test('monitor refuses DNS results for a private address before connecting', async () => {
  const result = await checkSource(approvedSourceUrl(source), {}, {
    resolve: async () => [{ address: '127.0.0.1', family: 4 }]
  });
  assert.equal(result.status, 'failed');
  assert.equal(result.httpStatus, null);
});
