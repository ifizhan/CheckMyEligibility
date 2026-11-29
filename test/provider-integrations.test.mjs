import assert from 'node:assert/strict';
import { test } from 'node:test';
import { beginGoogle, finishGoogle, googleConfigured } from '../integrations/google-auth.mjs';
import { guideAnswer } from '../integrations/guide-answer.mjs';
import { lookupReputation, reputationTarget } from '../integrations/url-reputation.mjs';

test('reputation lookup rejects sensitive URL components and sends only an opted-in site address', async t => {
  for (const input of ['https://example.org/reset?token=x', 'https://user@public.example.com/', 'http://192.168.1.1/', 'https://service.internal/', 'https://alpha.github.io/']) {
    assert.equal(reputationTarget(input), null);
  }
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.hostname, 'safebrowsing.googleapis.com');
    assert.equal(url.pathname, '/v4/threatMatches:find');
    assert.equal(options.method, 'POST');
    assert.deepEqual(JSON.parse(options.body).threatInfo.threatEntries, [{ url: 'https://example.org/' }]);
    assert.equal(options.redirect, 'error');
    return Response.json({ matches: [{ threatType: 'SOCIAL_ENGINEERING', cacheDuration: '60s' }] });
  });
  const previous = process.env.GOOGLE_SAFE_BROWSING_API_KEY;
  process.env.GOOGLE_SAFE_BROWSING_API_KEY = 'synthetic';
  try {
    assert.deepEqual(await lookupReputation('https://example.org/candidate'), { status: 'matched' });
  } finally {
    if (previous === undefined) delete process.env.GOOGLE_SAFE_BROWSING_API_KEY;
    else process.env.GOOGLE_SAFE_BROWSING_API_KEY = previous;
  }
});

test('Gemini receives reference notes and citations come from the local source list', async t => {
  const previous = { key: process.env.GEMINI_API_KEY, model: process.env.GEMINI_MODEL };
  process.env.GEMINI_API_KEY = 'synthetic';
  process.env.GEMINI_MODEL = 'models/gemini-3.5-flash-lite';
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent');
    assert.equal(options.headers['x-goog-api-key'], 'synthetic');
    const request = JSON.parse(options.body);
    assert.match(request.systemInstruction.parts[0].text, /Kannada/);
    assert.match(request.contents[0].parts[0].text, /daad.de/);
    return Response.json({ candidates: [{ content: { parts: [{ text: 'Mock answer' }] } }] });
  });
  try {
    const response = await guideAnswer('DAAD', 'kn');
    assert.equal(response.answer, 'Mock answer');
    assert.match(response.sources[0].url, /daad\.de/);
    assert.match(response.sources[0].verifiedOn, /^2026-/);
  } finally {
    for (const [env, previousValue] of [['GEMINI_API_KEY', previous.key], ['GEMINI_MODEL', previous.model]]) {
      if (previousValue === undefined) delete process.env[env];
      else process.env[env] = previousValue;
    }
  }
});

test('Google authorization uses PKCE and rejects unmatched state before token exchange', async t => {
  const config = { GOOGLE_CLIENT_ID: 'synthetic-id', GOOGLE_CLIENT_SECRET: 'synthetic-secret',
    GOOGLE_REDIRECT_URI: 'http://localhost:5173/api/account' };
  const before = Object.fromEntries(Object.keys(config).map(key => [key, process.env[key]]));
  Object.assign(process.env, config);
  const fetch = t.mock.method(globalThis, 'fetch', async () => { throw new Error('Unexpected network request'); });
  try {
    assert.equal(googleConfigured(), true);
    const { destination, attempt } = beginGoogle('register');
    assert.equal(destination.searchParams.get('code_challenge_method'), 'S256');
    assert.equal(destination.searchParams.has('nonce'), true);
    await assert.rejects(finishGoogle({ code: 'synthetic-code', state: 'wrong-state' }, attempt), /Invalid state/);
    assert.equal(fetch.mock.callCount(), 0);
  } finally {
    for (const [key, value] of Object.entries(before)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});
