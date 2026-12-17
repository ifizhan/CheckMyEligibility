export const maxDocumentBytes = 3_000_000;
export const maxPixels = 12_000_000;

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
