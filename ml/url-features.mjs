import { isIP } from 'node:net';

export function urlFeatures(url) {
  const host = url.hostname;
  const rest = url.pathname + url.search;
  const count = (text, pattern) => (text.match(pattern) ?? []).length;
  const squash = value => Math.log1p(value) / 5;
  return [
    Number(url.protocol === 'http:'),
    squash(host.length),
    squash(rest.length),
    squash(count(host, /\./g)),
    squash(count(host, /[0-9]/g)),
    squash(count(host, /-/g)),
    squash(count(rest, /[%@=_-]/g)),
    squash(count(url.pathname, /\//g)),
    Number(isIP(host.replace(/^\[|\]$/g, '')) !== 0),
    Number(Boolean(url.port)),
    Number(Boolean(url.search))
  ];
}

export function phishingScore(features, weights) {
  const linear = features.reduce((total, value, i) => total + value * weights[i + 1], weights[0]);
  return 1 / (1 + Math.exp(-linear));
}
