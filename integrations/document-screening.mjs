import { createCanvas, DOMMatrix, ImageData, loadImage, Path2D } from '@napi-rs/canvas';
import { copyFile, mkdtemp, rmdir, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createWorker } from 'tesseract.js';
import english from '@tesseract.js-data/eng';
import kannada from '@tesseract.js-data/kan';
import { maxDocumentBytes, maxPixels, validateFile } from './file-validation.mjs';
import { vaultCategories } from '../src/document-types.js';
export { maxDocumentBytes, validateFile } from './file-validation.mjs';

export const documentTypes = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' };
export const categories = vaultCategories;
export const maxDocumentPages = 3;
let screeningActive = false;
const prohibited = /\b(?:bank\s*(?:account|statement|pass\s*book)|pass\s*book|ifsc|micr|cvv|debit\s*card|credit\s*card|one.time.password|net\s*banking|aadhaar\s*(?:card|letter)|unique identification authority of india)\b|\b(?:password|otp)\s*:\s*\S|\b[A-Z]{4}0[A-Z0-9]{6}\b|ಬ್ಯಾಂಕ್\s*(?:ಖಾತೆ|ಪಾಸ್\s*ಬುಕ್|ಸ್ಟೇಟ್ಮೆಂಟ್)|ಆಧಾರ್\s*ಕಾರ್ಡ್/iu;
const documentLabels = {
  marksheet: /mark\s*(?:sheet|card|statement)|academic transcript|grade\s*(?:sheet|card)|ಅಂಕಪಟ್ಟಿ/iu,
  income: /income\s*(?:and\s*caste\s*)?certificat(?:e|ion)|certificate\s+of\s+(?:annual\s+|family\s+)?income|caste\s+(?:and|&)\s+income|ಆದಾಯ\s*ಪ್ರಮಾಣ\s*ಪತ್ರ|ಆದಾಯ.{0,32}ಜಾತಿ.{0,20}ಪ್ರಮಾಣ/iu,
  bonafide: /bona\s*fide|ಬೋನಾಫೈಡ್/iu,
  domicile: /domicile|residence\s*certificate|ನಿವಾಸ\s*ಪ್ರಮಾಣಪತ್ರ/iu,
  admission: /admission|fee\s*receipt|ದಾಖಲಾತಿ|ಪ್ರವೇಶ/iu,
  caste: /caste|category certificate|ಜಾತಿ/iu,
  birth: /birth\s*certificate|registration of births|ಜನನ\s*ಪ್ರಮಾಣಪತ್ರ/iu,
  disability: /disability\s*certificate|unique disability id|\bUDID\b|ಅಂಗವೈಕಲ್ಯ/iu,
  minority: /minority\s*certificate|ಅಲ್ಪಸಂಖ್ಯಾತ/iu,
  guardian: /guardianship|guardian.{0,20}certificate|ಪೋಷಕತ್ವ/iu,
  degree: /(?:degree|diploma|convocation|provisional)\s*certificate|awarded the degree|ಪದವಿ\s*ಪ್ರಮಾಣಪತ್ರ/iu,
  attendance: /attendance\s*(?:certificate|record)|ಹಾಜರಾತಿ/iu,
  transfer: /transfer\s*certificate|school leaving certificate|ವರ್ಗಾವಣೆ\s*ಪ್ರಮಾಣಪತ್ರ/iu,
  'farmer-registration': /farmer\s*(?:registration|id)|\bFRUITS\b|ರೈತರ\s*ನೋಂದಣಿ/iu,
  'land-record': /\bRTC\b|pahani|record of rights|land record|ಪಹಣಿ/iu,
  'labour-registration': /labou?r\s*(?:card|registration)|construction workers.{0,20}welfare|ಕಾರ್ಮಿಕ/iu,
  eshram: /e[\s-]*shram|\bUAN\b|ಇ[\s-]*ಶ್ರಮ/iu,
  pension: /pension\s*(?:order|certificate|payment)|ಪಿಂಚಣಿ/iu,
  livestock: /livestock\s*(?:certificate|registration)|animal husbandry|ಜಾನುವಾರು/iu
};

export function suggestCertificateDates(text) {
  const fields = {};
  for (const [key, pattern] of [
    ['issued', /(?:date\s+of\s+issue|issue\s+date|issued\s+on)\s*[:.-]?\s*(\d{1,2})[./-](\d{1,2})[./-](\d{4})/iu],
    ['expires', /(?:valid\s+(?:up\s+to|until)|expiry\s+date|expires\s+on)\s*[:.-]?\s*(\d{1,2})[./-](\d{1,2})[./-](\d{4})/iu]
  ]) {
    const match = text.match(pattern);
    if (!match) continue;
    const [, day, month, year] = match;
    const value = year + '-' + month.padStart(2, '0') + '-' + day.padStart(2, '0');
    if (Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value) fields[key] = value;
  }
  return fields;
}

export function suggestDocumentMetadata(text, category) {
  const dates = suggestCertificateDates(text);
  if (!['marksheet', 'degree'].includes(category)) return dates;
  const academic = {};
  const year = text.match(/(?:academic year|ಶೈಕ್ಷಣಿಕ ವರ್ಷ)\s*:?\s*((?:19|20)\d{2})\s*[-–/]\s*((?:19|20)?\d{2})\b/iu);
  if (year && Number(year[2].slice(-2)) === (Number(year[1]) + 1) % 100) academic.year = year[1] + '-' + year[2].slice(-2);
  const term = text.match(/\b(semester|trimester)\s*[-:]?\s*(1[0-2]|[1-9])\b/iu);
  if (term) [academic.period, academic.number] = [term[1].toLowerCase(), term[2]];
  return Object.keys(academic).length ? { ...dates, academic } : dates;
}

export function screeningVerdict(text, category) {
  const normalized = text.normalize('NFKC').replace(/\s+/g, ' ');
  if (prohibited.test(normalized)) return 'prohibited';
  if (normalized.length < 30) return 'unreadable';
  if (!documentLabels[category]?.test(normalized)) {
    const strongTypes = ['birth', 'marksheet', 'degree', 'income'];
    return strongTypes.some(type => type !== category && documentLabels[type].test(normalized)) ? 'document_mismatch' : 'document_uncertain';
  }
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

export async function screenDocument(bytes, type, category, confirmType = false) {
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
        if (confidence < 50) return { error: 'unreadable' };
        if (verdict !== 'passed' && !(confirmType && verdict === 'document_uncertain')) return { error: verdict };
        const output = type === 'image/png' ? canvas.toBuffer('image/png') : canvas.toBuffer('image/jpeg', 88);
        return output.length <= maxDocumentBytes ? { bytes: output, suggested: suggestDocumentMetadata(text, category) } : { error: 'invalid_file' };
      }
      task = await openPdf(bytes);
      const pdf = await task.promise;
      if (pdf.numPages > maxDocumentPages || await pdf.getAttachments() || await pdf.getJSActions()) return { error: 'unsupported_pdf' };
      let combined = '';
      for (let number = 1; number <= pdf.numPages; number++) {
        const page = await pdf.getPage(number);
        if (await page.getJSActions()) return { error: 'unsupported_pdf' };
        const layer = (await page.getTextContent()).items.map(item => item.str ?? '').join(' ');
        const { text, confidence } = await read(await pdfCanvas(page));
        const pageText = layer + ' ' + text;
        if (screeningVerdict(pageText, category) === 'prohibited') return { error: 'prohibited' };
        if (layer.trim().length < 25 && (text.trim().length < 25 || confidence < 50)) return { error: 'unreadable' };
        combined += ' ' + pageText;
        page.cleanup();
      }
      const verdict = screeningVerdict(combined, category);
      return verdict === 'passed' || (confirmType && verdict === 'document_uncertain')
        ? { bytes, suggested: suggestDocumentMetadata(combined, category) } : { error: verdict };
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

export async function makePdfPreview(bytes, number = 1) {
  const task = await openPdf(bytes);
  try {
    const pdf = await task.promise;
    if (number > pdf.numPages) return null;
    const canvas = await pdfCanvas(await pdf.getPage(number), 1200);
    return { image: canvas.toBuffer('image/jpeg', 86), pages: pdf.numPages };
  } finally {
    await task.destroy();
  }
}
