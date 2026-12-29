import { uploadApi } from '@/services';

const MAX_IMAGE_SIDE = 1280;
const MAX_VIDEO_BYTES = 25 * 1024 * 1024;
const MAX_RAW_IMAGE_BYTES = 15 * 1024 * 1024;

const readAsDataUrl = (file: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error('Không đọc được tệp'));
    r.readAsDataURL(file);
  });

/** Downscales large photos so uploads stay small and fast; GIFs are sent untouched to keep their animation. */
async function compressImage(file: File): Promise<string> {
  if (file.type === 'image/gif') return readAsDataUrl(file);
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không đọc được ảnh'));
      el.src = url;
    });
    const scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.86);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export interface UploadedMedia {
  url: string;
  kind: 'image' | 'video';
}

/** Validates, compresses (images) and uploads one file. Throws an Error with a user-facing message. */
export async function uploadMedia(file: File, opts: { allowVideo?: boolean } = {}): Promise<UploadedMedia> {
  const isVideo = file.type.startsWith('video/');
  if (isVideo) {
    if (!opts.allowVideo) throw new Error('Chỉ được chọn tệp ảnh');
    if (!['video/mp4', 'video/webm'].includes(file.type)) throw new Error('Chỉ hỗ trợ video MP4 hoặc WebM');
    if (file.size > MAX_VIDEO_BYTES) throw new Error('Video tối đa 25MB');
    const res = await uploadApi.file(await readAsDataUrl(file));
    return { url: res.url, kind: 'video' };
  }
  if (!file.type.startsWith('image/')) throw new Error('Vui lòng chọn tệp ảnh');
  if (file.size > MAX_RAW_IMAGE_BYTES) throw new Error('Ảnh tối đa 15MB');
  const res = await uploadApi.file(await compressImage(file));
  return { url: res.url, kind: 'image' };
}
