import { createCanvas, DOMMatrix, ImageData, loadImage, Path2D } from '@napi-rs/canvas';
import { copyFile, mkdtemp, rmdir, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createWorker } from 'tesseract.js';
import english from '@tesseract.js-data/eng';
import kannada from '@tesseract.js-data/kan';

export const documentTypes = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' };
export const categories = ['marksheet', 'income', 'bonafide', 'domicile', 'admission', 'caste'];
export const maxDocumentBytes = 3_000_000;
const maxPixels = 12_000_000;
const maxPages = 3;
let screeningActive = false;
const prohibited = /\b(?:bank\s*(?:account|statement|pass\s*book)|pass\s*book|ifsc|micr|cvv|debit\s*card|credit\s*card|one.time.password|net\s*banking)\b|\b[A-Z]{4}0[A-Z0-9]{6}\b|ಬ್ಯಾಂಕ್\s*(?:ಖಾತೆ|ಪಾಸ್\s*ಬುಕ್|ಸ್ಟೇಟ್ಮೆಂಟ್)/iu;
const documentLabels = {
  marksheet: /mark\s*(?:sheet|card|statement)|academic transcript|grade\s*(?:sheet|card)|ಅಂಕಪಟ್ಟಿ/iu,
  income: /income\s*certificate|ಆದಾಯ\s*ಪ್ರಮಾಣಪತ್ರ/iu,
  bonafide: /bona\s*fide|ಬೋನಾಫೈಡ್/iu,
  domicile: /domicile|residence\s*certificate|ನಿವಾಸ\s*ಪ್ರಮಾಣಪತ್ರ/iu,
  admission: /admission|fee\s*receipt|ದಾಖಲಾತಿ|ಪ್ರವೇಶ/iu,
  caste: /caste|category certificate|caste certificate/iu
};

function jpegSize(bytes) {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let index = 2;
  while (index + 9 < bytes.length && bytes[index++] === 0xff) {
    while (bytes[index] === 0xff) index++;
    const marker = bytes[index++];
    if (marker === 0xda || marker === 0xd9) return null;
    const length = bytes.readUInt16BE(index);
    if (length < 2 || index + length > bytes.length) return null;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker) && length >= 8) {
      return { width: bytes.readUInt16BE(index + 5), height: bytes.readUInt16BE(index + 3) };
    }
    index += length;
  }
  return null;
}

export function validateFile(bytes, type) {
  if (!Buffer.isBuffer(bytes) || bytes.length < 24 || bytes.length > maxDocumentBytes) return false;
  if (type === 'application/pdf') return /^%PDF-[12]\.\d/.test(bytes.subarray(0, 8).toString('ascii'));
  let size;
  if (type === 'image/png' && bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) &&
      bytes.toString('ascii', 12, 16) === 'IHDR') {
    size = { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  } else if (type === 'image/jpeg') {
    size = jpegSize(bytes);
  }
  return Boolean(size?.width && size.height && size.width * size.height <= maxPixels);
}

export function screeningVerdict(text, category) {
  const normalized = text.normalize('NFKC').replace(/\s+/g, ' ');
  if (prohibited.test(normalized)) return 'prohibited';
  if (normalized.length < 30 || !documentLabels[category]?.test(normalized)) return 'unreadable';
  return 'passed';
}

async function openPdf(bytes) {
  globalThis.DOMMatrix ??= DOMMatrix;
  globalThis.ImageData ??= ImageData;
  globalThis.Path2D ??= Path2D;
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const fonts = fileURLToPath(import.meta.resolve('pdfjs-dist/package.json')).replace(/package\.json$/, 'standard_fonts/');
  return getDocument({ data: Uint8Array.from(bytes), isEvalSupported: false, enableXfa: false,
    disableFontFace: true, standardFontDataUrl: fonts, maxImageSize: maxPixels,
    canvasMaxAreaInBytes: maxPixels * 4, useWasm: false });
}

async function pdfCanvas(page, maxEdge = 1700) {
  const basic = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: maxEdge / Math.max(basic.width, basic.height) });
  const canvas = createCanvas(Math.max(1, Math.ceil(viewport.width)), Math.max(1, Math.ceil(viewport.height)));
  await page.render({ canvas, canvasContext: canvas.getContext('2d'), viewport }).promise;
  return canvas;
}

async function localOcr() {
  const languages = [english, kannada];
  const directory = await mkdtemp(join(tmpdir(), 'cme-ocr-'));
  try {
    for (const { code, langPath } of languages) {
      const filename = code + '.traineddata.gz';
      await copyFile(join(langPath, '..', '4.0.0_best_int', filename), join(directory, filename));
    }
    return await createWorker('eng+kan', 1, { langPath: directory, cacheMethod: 'none', errorHandler: () => {} });
  } finally {
    for (const { code } of languages) await unlink(join(directory, code + '.traineddata.gz')).catch(() => {});
    await rmdir(directory).catch(() => {});
  }
}

export async function screenDocument(bytes, type, category) {
  if (!validateFile(bytes, type)) return { error: 'invalid_file' };
  if (screeningActive) return { error: 'screening_busy' };
  screeningActive = true;
  let worker;
  let task;
  let timeout;
  try {
    worker = await localOcr();
    const evaluate = async () => {
      const read = async canvas => (await worker.recognize(canvas.toBuffer('image/png'))).data;
      if (type !== 'application/pdf') {
        const image = await loadImage(bytes);
        const ratio = Math.min(1, 2000 / Math.max(image.width, image.height));
        const canvas = createCanvas(Math.max(1, Math.ceil(image.width * ratio)), Math.max(1, Math.ceil(image.height * ratio)));
        const context = canvas.getContext('2d');
        context.fillStyle = '#fff';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const { text, confidence } = await read(canvas);
        const verdict = screeningVerdict(text, category);
        if (verdict === 'prohibited') return { error: verdict };
        if (verdict !== 'passed' || confidence < 50) return { error: 'unreadable' };
        const output = type === 'image/png' ? canvas.toBuffer('image/png') : canvas.toBuffer('image/jpeg', 88);
        return output.length <= maxDocumentBytes ? { bytes: output } : { error: 'invalid_file' };
      }
      task = await openPdf(bytes);
      const pdf = await task.promise;
      if (pdf.numPages > maxPages || await pdf.getAttachments() || await pdf.getJSActions()) return { error: 'unsupported_pdf' };
      let combined = '';
      for (let number = 1; number <= pdf.numPages; number++) {
        const page = await pdf.getPage(number);
        const layer = (await page.getTextContent()).items.map(item => item.str ?? '').join(' ');
        const { text, confidence } = await read(await pdfCanvas(page));
        const pageText = layer + ' ' + text;
        if (screeningVerdict(pageText, category) === 'prohibited') return { error: 'prohibited' };
        if (text.trim().length < 25 || confidence < 50) return { error: 'unreadable' };
        combined += ' ' + pageText;
        page.cleanup();
      }
      const verdict = screeningVerdict(combined, category);
      return verdict === 'passed' ? { bytes } : { error: verdict };
    };
    return await Promise.race([
      evaluate(),
      new Promise(resolve => { timeout = setTimeout(() => resolve({ error: 'screening_busy' }), 35_000); })
    ]);
  } catch {
    return { error: 'unreadable' };
  } finally {
    clearTimeout(timeout);
    try { await worker?.terminate(); } catch {}
    try { await task?.destroy(); } catch {}
    screeningActive = false;
  }
}

export async function makePdfPreview(bytes) {
  const task = await openPdf(bytes);
  try {
    const pdf = await task.promise;
    return (await pdfCanvas(await pdf.getPage(1), 900)).toBuffer('image/jpeg', 80);
  } finally {
    await task.destroy();
  }
}
