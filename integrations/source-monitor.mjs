import { lookup } from 'node:dns/promises';
import { BlockList } from 'node:net';
import { Agent, fetch } from 'undici';

const blocked = new BlockList();
for (const [address, prefix] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24],
  ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24],
  ['203.0.113.0', 24], ['224.0.0.0', 3]
]) blocked.addSubnet(address, prefix);

export function approvedSourceUrl(source) {
  if (source.automation_approved !== true || source.collection_method !== 'head-monitor' ||
      typeof source.permission_reference !== 'string' || !source.permission_reference.trim()) return null;
  const url = new URL(source.monitor_url);
  if (url.protocol !== 'https:' || url.hostname !== source.host || url.port ||
      url.username || url.password || url.hash || url.search || !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+\.[a-z]+$|^[a-z0-9-]+\.[a-z]+$/i.test(url.hostname)) {
    throw new Error('Invalid monitor URL');
  }
  return url;
}

export async function checkSource(url, previous = {}, { resolve = lookup, request = fetch } = {}) {
  const dispatcher = new Agent({ connect: { lookup(host, options, callback) {
    if (host !== url.hostname) return callback(new Error('Unexpected monitor host'));
    resolve(host, { all: true, family: 4 }).then(addresses => {
      if (!addresses.length || addresses.some(({ address, family }) => family !== 4 || blocked.check(address))) {
        callback(new Error('Monitor host did not resolve to a public address'));
      } else if (options.all) {
        callback(null, addresses);
      } else {
        callback(null, addresses[0].address, 4);
      }
    }, callback);
  } } });
  try {
    const response = await request(url, { method: 'HEAD', redirect: 'error', dispatcher, signal: AbortSignal.timeout(8_000) });
    if (!response.ok) return { status: 'failed', httpStatus: response.status };
    const etag = response.headers.get('etag')?.slice(0, 512) ?? null;
    const lastModified = response.headers.get('last-modified')?.slice(0, 128) ?? null;
    if (!etag && !lastModified) return { status: 'unsupported', httpStatus: response.status };
    const change = previous.etag || previous.lastModified;
    const changed = change && (etag !== previous.etag || lastModified !== previous.lastModified);
    return { status: changed ? 'review' : change ? 'unchanged' : 'baseline', httpStatus: response.status, etag, lastModified };
  } catch {
    return { status: 'failed', httpStatus: null };
  } finally {
    await dispatcher.destroy();
  }
}
