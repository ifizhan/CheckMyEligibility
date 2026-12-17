import { readFile } from 'node:fs/promises';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import { InferenceSession, Tensor, env } from 'onnxruntime-web/wasm';
import { validateFile } from './file-validation.mjs';

const size = 640;
const pixels = size * size;
let detector;

function loadDetector() {
  env.wasm.numThreads = 1;
  env.wasm.proxy = false;
  detector ??= readFile(new URL('../models/yunet/face_detection_yunet_2023mar.onnx', import.meta.url))
    .then(bytes => InferenceSession.create(Uint8Array.from(bytes), { executionProviders: ['wasm'] }))
    .catch(error => { detector = undefined; throw error; });
  return detector;
}

function overlap(first, second) {
  const w = Math.max(0, Math.min(first.x + first.w, second.x + second.w) - Math.max(first.x, second.x));
  const h = Math.max(0, Math.min(first.y + first.h, second.y + second.h) - Math.max(first.y, second.y));
  return w * h / (first.w * first.h + second.w * second.h - w * h);
}

function facesFrom(outputs) {
  const candidates = [];
  for (const stride of [8, 16, 32]) {
    const rows = size / stride;
    const confidence = outputs['cls_' + stride].data;
    const presence = outputs['obj_' + stride].data;
    const boxes = outputs['bbox_' + stride].data;
    for (let i = 0; i < confidence.length; i++) {
      const score = Math.sqrt(Math.max(0, confidence[i]) * Math.max(0, presence[i]));
      if (score < .58) continue;
      const j = i * 4;
      const w = Math.exp(boxes[j + 2]) * stride;
      const h = Math.exp(boxes[j + 3]) * stride;
      if (Math.min(w, h) < 45) continue;
      candidates.push({ score, w, h, x: (i % rows + boxes[j]) * stride - w / 2,
        y: (Math.floor(i / rows) + boxes[j + 1]) * stride - h / 2 });
    }
  }
  const faces = [];
  for (const face of candidates.sort((a, b) => b.score - a.score).slice(0, 250)) {
    if (!faces.some(keep => overlap(keep, face) > .3)) faces.push(face);
  }
  return faces;
}

function imageQuality(image, face, ratio, left, top) {
  const sw = (face.w / ratio) * .75;
  const sh = (face.h / ratio) * .75;
  const sx = (face.x - left + .125 * face.w) / ratio;
  const sy = (face.y - top + .125 * face.h) / ratio;
  const sample = createCanvas(96, 96);
  const ctx = sample.getContext('2d');
  ctx.drawImage(image, sx, sy, sw, sh, 0, 0, 96, 96);
  const rgba = ctx.getImageData(0, 0, 96, 96).data;
  const gray = new Float32Array(96 * 96);
  let clipped = 0;
  for (let i = 0; i < gray.length; i++) {
    const k = i * 4;
    gray[i] = (rgba[k] + 2 * rgba[k + 1] + rgba[k + 2]) / 4;
    if (gray[i] < 12 || gray[i] > 248) clipped++;
  }
  if (clipped > gray.length * .72) return 'photo_lighting';
  let edges = 0;
  for (let y = 1; y < 95; y++) {
    for (let x = 1; x < 95; x++) {
      const i = y * 96 + x;
      edges += (4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - 96] - gray[i + 96]) ** 2;
    }
  }
  return edges / (94 * 94) < 18 ? 'photo_blurry' : null;
}

export async function validatePassportPhoto(bytes, type) {
  if (!['image/jpeg', 'image/png'].includes(type) || !validateFile(bytes, type)) return { error: 'invalid_file' };
  let image;
  try { image = await loadImage(bytes); } catch { return { error: 'invalid_file' }; }
  const aspect = image.width / image.height;
  if (image.width < 300 || image.height < 380 || aspect < .69 || aspect > .84) return { error: 'photo_resolution' };
  const ratio = size / Math.max(image.width, image.height);
  const width = image.width * ratio;
  const height = image.height * ratio;
  const left = Math.floor((size - width) / 2);
  const top = Math.floor((size - height) / 2);
  const frame = createCanvas(size, size);
  const context = frame.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, size, size);
  context.drawImage(image, left, top, width, height);
  const rgba = context.getImageData(0, 0, size, size).data;
  const input = new Float32Array(3 * pixels);
  for (let i = 0; i < pixels; i++) {
    input[i] = rgba[4 * i + 2];
    input[i + pixels] = rgba[4 * i + 1];
    input[i + 2 * pixels] = rgba[4 * i];
  }
  const session = await loadDetector();
  const faces = facesFrom(await session.run({ [session.inputNames[0]]: new Tensor('float32', input, [1, 3, size, size]) }));
  const face = faces[0];
  if (!face || face.score < .76) return { error: 'photo_no_face' };
  if (faces.slice(1).some(other => other.w * other.h >= face.w * face.h * .20)) return { error: 'photo_multiple_faces' };
  const cx = (face.x + face.w / 2 - left) / width;
  const cy = (face.y + face.h / 2 - top) / height;
  if (cx < .29 || cx > .71 || cy < .25 || cy > .66 || face.h / height < .31 || face.h / height > .80 ||
      face.x < left || face.x + face.w > left + width) return { error: 'photo_position' };
  const quality = imageQuality(image, face, ratio, left, top);
  if (quality) return { error: quality };

  // Re-encode pixels to discard EXIF, embedded data and the uploader's original metadata.
  const output = createCanvas(420, 540);
  const outputContext = output.getContext('2d');
  outputContext.fillStyle = '#fff';
  outputContext.fillRect(0, 0, 420, 540);
  outputContext.drawImage(image, 0, 0, 420, 540);
  return { bytes: output.toBuffer('image/jpeg', 90), type: 'image/jpeg' };
}
