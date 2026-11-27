import { createReadStream } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { parse } from 'csv-parse';
import { getDomain } from 'tldts';
import { phishingScore, urlFeatures } from './url-features.mjs';

const path = process.argv[2];
if (!path) throw new Error('Pass the path to the UCI PhiUSIIL CSV.');
const train = [];
const heldOut = [];
for await (const row of createReadStream(path).pipe(parse({ columns: true, bom: true, skip_empty_lines: true }))) {
  const url = URL.parse(row.URL ?? '');
  if (!url || !['http:', 'https:'].includes(url.protocol) || !['0', '1'].includes(row.label)) continue;
  const group = getDomain(url.hostname, { allowPrivateDomains: true }) ?? url.hostname;
  const fold = createHash('sha256').update(group).digest()[0];
  (fold < 51 ? heldOut : train).push({ features: urlFeatures(url), phishing: Number(row.label === '0') });
}
if (train.length < 1000 || heldOut.length < 1000 ||
    ![train, heldOut].every(rows => rows.some(row => row.phishing) && rows.some(row => !row.phishing))) {
  throw new Error('Expected labeled train and test examples for both classes.');
}
const weights = new Array(train[0].features.length + 1).fill(0);
for (let epoch = 0; epoch < 45; epoch += 1) {
  const gradient = new Array(weights.length).fill(0);
  for (const { features, phishing } of train) {
    const error = phishingScore(features, weights) - phishing;
    gradient[0] += error;
    for (let i = 0; i < features.length; i += 1) gradient[i + 1] += error * features[i];
  }
  for (let i = 0; i < weights.length; i += 1) {
    weights[i] -= 3 * (gradient[i] / train.length + (i === 0 ? 0 : 0.0001 * weights[i]));
  }
}
const threshold = 0.7;
const metrics = { train: train.length, test: heldOut.length, tp: 0, tn: 0, fp: 0, fn: 0 };
for (const { features, phishing } of heldOut) {
  const predicted = phishingScore(features, weights) >= threshold;
  metrics[predicted ? (phishing ? 'tp' : 'fp') : (phishing ? 'fn' : 'tn')] += 1;
}
const { tp, fp, fn } = metrics;
metrics.precision = tp / (tp + fp);
metrics.recall = tp / (tp + fn);
metrics.f1 = 2 * tp / (2 * tp + fp + fn);
await writeFile(new URL('./model.json', import.meta.url), JSON.stringify({ weights, threshold, metrics }, null, 2) + '\n');
console.log(JSON.stringify(metrics));
