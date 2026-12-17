import { createHash } from 'node:crypto';
import { parse } from 'tldts';

const cache = new Map();

export function reputationTarget(input) {
  const url = URL.parse(input);
  if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
      url.search || url.hash || url.port) return null;
  const host = url.hostname.replace(/\.$/, '');
  const domain = parse(host, { allowPrivateDomains: true });
  if (!domain.domain || !domain.isIcann || domain.isPrivate || domain.isIp) return null;
  return url.protocol + '//' + host + '/';
}

export async function lookupReputation(input) {
  const key = process.env.GOOGLE_SAFE_BROWSING_API_KEY;
  const target = reputationTarget(input);
  if (!key || !target) return { status: 'skipped' };
  const id = createHash('sha256').update(target).digest('hex');
  const existing = cache.get(id);
  if (existing?.expires > Date.now()) return existing.result;
  const endpoint = new URL('https://safebrowsing.googleapis.com/v4/threatMatches:find');
  try {
    const response = await fetch(endpoint, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(4000),
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client: { clientId: 'check-my-eligibility', clientVersion: '1.0' },
        threatInfo: {
          threatTypes: ['MALWARE', 'SOCIAL_ENGINEERING', 'UNWANTED_SOFTWARE'],
          platformTypes: ['ANY_PLATFORM'], threatEntryTypes: ['URL'], threatEntries: [{ url: target }]
        }
      })
    });
    if (!response.ok) return { status: 'unavailable' };
    const data = await response.json();
    if (!data || typeof data !== 'object' || Array.isArray(data) ||
        Object.hasOwn(data, 'matches') && !Array.isArray(data.matches)) return { status: 'unavailable' };
    const matches = data.matches ?? [];
    const result = { status: matches.length ? 'matched' : 'clear' };
    const lifetime = matches.length ? Math.min(...matches.map(match => Number(match.cacheDuration?.replace(/s$/, '')))) : 0;
    if (Number.isFinite(lifetime) && lifetime > 0) {
      cache.delete(id);
      if (cache.size >= 1000) cache.delete(cache.keys().next().value);
      cache.set(id, { result, expires: Date.now() + lifetime * 1000 });
    }
    return result;
  } catch {
    return { status: 'unavailable' };
  }
}
