const configured = (...names) => names.every(name => Boolean(process.env[name]));
let failure = false;

async function check(label, names, probe) {
  const missing = names.filter(name => !process.env[name]);
  if (missing.length) {
    console.log(label + ' — missing ' + missing.join(', '));
    return;
  }
  try {
    console.log(label + ' — ' + await probe());
  } catch {
    console.log(label + ' — check failed');
    failure = true;
  }
}

async function providerJson(url, headers) {
  const response = await fetch(url, { headers, redirect: 'error', signal: AbortSignal.timeout(7000) });
  if (!response.ok) throw new Error('Provider rejected request');
  return response.json();
}

await check('Gemini', ['GEMINI_API_KEY', 'GEMINI_MODEL'], async () => {
  const { configuredGeminiModel } = await import('../integrations/guide-answer.mjs');
  const model = configuredGeminiModel();
  if (!model) throw new Error('Invalid model ID');
  const result = await providerJson('https://generativelanguage.googleapis.com/v1beta/models/' + model,
    { 'x-goog-api-key': process.env.GEMINI_API_KEY });
  if (!result.supportedGenerationMethods?.includes('generateContent')) throw new Error('Model lacks text generation');
  return 'model and credential verified';
});

await check('Google OAuth', ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'GOOGLE_REDIRECT_URI'], async () => {
  const { googleConfigured } = await import('../integrations/google-auth.mjs');
  if (!googleConfigured()) throw new Error('Invalid redirect settings');
  return 'local configuration loaded. Verify via a browser sign-in';
});

await check('Google Safe Browsing', ['GOOGLE_SAFE_BROWSING_API_KEY'], async () => {
  const { lookupReputation } = await import('../integrations/url-reputation.mjs');
  const result = await lookupReputation('https://example.org/');
  if (!['clear', 'matched'].includes(result.status)) throw new Error('Provider unavailable');
  return 'provider accepted a lookup for a public example host';
});

await check('Supabase Storage', ['SUPABASE_URL', 'SUPABASE_SECRET_KEY', 'SUPABASE_STORAGE_BUCKET'], async () => {
  const origin = new URL(process.env.SUPABASE_URL);
  const bucket = process.env.SUPABASE_STORAGE_BUCKET;
  if (origin.protocol !== 'https:' || !/^[a-z0-9-]+\.supabase\.co$/.test(origin.hostname) ||
      origin.username || origin.password || origin.port || !/^[a-zA-Z0-9_-]+$/.test(bucket)) {
    throw new Error('Invalid hosted Supabase storage configuration');
  }
  const key = process.env.SUPABASE_SECRET_KEY;
  const headers = { apikey: key };
  if (!key.startsWith('sb_')) headers.Authorization = 'Bearer ' + key;
  const found = await providerJson(new URL('/storage/v1/bucket/' + encodeURIComponent(bucket), origin), headers);
  if (found.public !== false) throw new Error('Storage bucket is not private');
  return 'private bucket verified';
});

console.log('Resend — ' + (configured('RESEND_API_KEY', 'RESEND_FROM') ? 'settings present. No email sent' : 'missing sender settings'));
process.exitCode = failure ? 1 : 0;
