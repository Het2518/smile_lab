import mongoose from 'mongoose';

/**
 * Recursively strips MongoDB operator keys ($...) and dotted keys from objects.
 */
export function stripMongoOperators(value) {
  if (Array.isArray(value)) {
    return value.map((item) => stripMongoOperators(item));
  }
  if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = stripMongoOperators(val);
    }
    return clean;
  }
  return value;
}

export function slugify(input) {
  return String(input)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

/**
 * Validates file magic bytes against declared MIME type to prevent spoofed extensions.
 */
export function validateFileMagicBytes(buffer, mimeType) {
  if (!buffer || buffer.length < 4) return { valid: false, kind: null };

  if (mimeType === 'application/pdf') {
    const header = buffer.subarray(0, 5).toString('ascii');
    return { valid: header === '%PDF-', kind: header === '%PDF-' ? 'pdf' : null };
  }

  if (mimeType === 'image/png') {
    const isPng =
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a;
    return { valid: isPng, kind: isPng ? 'image' : null };
  }

  if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') {
    const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    return { valid: isJpeg, kind: isJpeg ? 'image' : null };
  }

  if (mimeType === 'image/gif') {
    const sig = buffer.subarray(0, 6).toString('ascii');
    const isGif = sig === 'GIF87a' || sig === 'GIF89a';
    return { valid: isGif, kind: isGif ? 'image' : null };
  }

  if (mimeType === 'image/webp') {
    const riff = buffer.subarray(0, 4).toString('ascii');
    const webp = buffer.length >= 12 && buffer.subarray(8, 12).toString('ascii');
    const isWebp = riff === 'RIFF' && webp === 'WEBP';
    return { valid: isWebp, kind: isWebp ? 'image' : null };
  }

  return { valid: false, kind: null };
}
