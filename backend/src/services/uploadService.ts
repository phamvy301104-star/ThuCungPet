import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { HttpError } from '../utils/http.js';

export const UPLOAD_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'uploads');

const LIMITS = {
  image: { max: 6 * 1024 * 1024, types: { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' } as Record<string, string> },
  video: { max: 25 * 1024 * 1024, types: { 'video/mp4': 'mp4', 'video/webm': 'webm' } as Record<string, string> },
};

/** Persists a base64 data URL (image or short video) and returns its public path, e.g. `/uploads/<uuid>.jpg`. */
export async function saveDataUrl(dataUrl: string) {
  const match = /^data:([\w/+.-]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) throw new HttpError(400, 'Tệp tải lên không hợp lệ');
  const [, mime, b64] = match;
  const kind = mime.startsWith('video/') ? 'video' : 'image';
  const ext = LIMITS[kind].types[mime];
  if (!ext) throw new HttpError(400, kind === 'video' ? 'Chỉ hỗ trợ video MP4 hoặc WebM' : 'Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc GIF');
  const buffer = Buffer.from(b64, 'base64');
  if (buffer.length > LIMITS[kind].max) throw new HttpError(413, `Tệp quá lớn (tối đa ${LIMITS[kind].max / 1024 / 1024}MB)`);
  await mkdir(UPLOAD_DIR, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(UPLOAD_DIR, name), buffer);
  return { url: `/uploads/${name}`, kind, size: buffer.length };
}
