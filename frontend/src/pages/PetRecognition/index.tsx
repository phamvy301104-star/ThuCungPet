import { useCallback, useEffect, useRef, useState, type DragEvent } from 'react';
import { motion } from 'framer-motion';
import { Camera, ClipboardPaste, ImageUp, ScanSearch, UploadCloud } from 'lucide-react';
import { aiApi } from '@/services';
import { errorMessage } from '@/services/api';
import { toast } from '@/store/toast';
import { Badge, Button, GlassCard } from '@/components/ui';
import { Reveal } from '@/components/animations';
import { cn } from '@/lib/format';
import type { Recognition } from '@/types';
import { CameraModal } from './CameraModal';

// Generous because the image is downscaled before upload, and browsers copy photos to the clipboard as large PNGs.
const MAX_BYTES = 25 * 1024 * 1024;

/** Downscale to keep the JSON payload small. */
function toDataUrl(file: File, maxSide = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      // CPU-backed canvas: GPU readback can come back blank when the GPU is busy.
      canvas.getContext('2d', { willReadFrequently: true })!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Không đọc được ảnh'));
    };
    img.src = url;
  });
}

export default function PetRecognition() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState<Recognition | null>(null);
  const [loading, setLoading] = useState(false);
  const [drag, setDrag] = useState(false);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);

  const [camera, setCamera] = useState(false);

  const pick = useCallback(async (file?: File) => {
    if (!file || loading) return;
    setCamera(false);
    if (!file.type.startsWith('image/')) return toast.error('Vui lòng chọn tệp ảnh');
    if (file.size > MAX_BYTES) return toast.error('Ảnh tối đa 25MB');
    try {
      setPreview(await toDataUrl(file));
      setFileName(file.name);
      setResult(null);
      setDims(null);
    } catch (e) {
      toast.error(errorMessage(e, 'Không đọc được ảnh'));
    }
  }, [loading]);

  // Ctrl+V anywhere on the page: copied images, screenshots and files copied from the file manager.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.files ?? []);
      if (!files.length) return;
      e.preventDefault();
      void pick(files.find((f) => f.type.startsWith('image/')) ?? files[0]);
    };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [pick]);

  const pasteFromClipboard = async () => {
    try {
      for (const item of await navigator.clipboard.read()) {
        const type = item.types.find((t) => t.startsWith('image/'));
        if (type) return void pick(new File([await item.getType(type)], `dan-${Date.now()}.${type.split('/')[1]}`, { type }));
      }
      toast.error('Chưa thấy ảnh trong bộ nhớ tạm. Nếu bạn sao chép tệp ảnh, hãy nhấn Ctrl+V.');
    } catch {
      toast.error('Trình duyệt chưa cho đọc bộ nhớ tạm. Hãy nhấn Ctrl+V để dán ảnh.');
    }
  };

  const analyze = async () => {
    if (!preview) return;
    setLoading(true);
    try {
      const [res] = await Promise.all([aiApi.recognize({ fileName, image: preview }), new Promise((r) => setTimeout(r, 900))]);
      setResult(res);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    const file = e.dataTransfer.files[0];
    if (!file) return toast.error('Không lấy được ảnh này. Hãy sao chép ảnh rồi nhấn Ctrl+V.');
    void pick(file);
  };

  return (
    <div className="space-y-6">
      <Reveal>
        <div className="space-y-2 text-center">
          <h1 className="title-ink text-3xl font-black sm:text-4xl">Nhận diện thú cưng</h1>
          <p className="text-ink-800/90">Chụp, tải lên hoặc dán ảnh để AI nhận diện giống loài và gợi ý cách chăm sóc phù hợp.</p>
        </div>
      </Reveal>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard variant="strong" className="space-y-4">
          <div
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
            className={cn('relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition', drag ? 'border-brand-300 bg-white/20' : 'border-white/30 bg-white/5')}
          >
            {preview ? (
              <>
                <img src={preview} alt="Ảnh thú cưng đã chọn" className="h-full w-full object-contain" onLoad={(e) => setDims({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} />
                {result?.detections && result.detections.length > 0 && dims && (
                  <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" viewBox={`0 0 ${dims.w} ${dims.h}`} preserveAspectRatio="xMidYMid meet">
                    {result.detections.map((d, i) => {
                      const [x, y, w, h] = d.box;
                      const fs = dims.w * 0.034;
                      const top = i === 0;
                      return (
                        <g key={i}>
                          <rect x={x * dims.w} y={y * dims.h} width={w * dims.w} height={h * dims.h} rx={fs * 0.4} fill="none" stroke={top ? '#8b6cf6' : '#f0abfc'} strokeWidth={dims.w * (top ? 0.006 : 0.004)} />
                          <rect x={x * dims.w} y={Math.max(0, y * dims.h - fs * 1.7)} width={fs * (d.labelVi.length * 0.62 + 4.2)} height={fs * 1.6} rx={fs * 0.4} fill={top ? '#8b6cf6' : '#f0abfc'} />
                          <text x={x * dims.w + fs * 0.5} y={Math.max(0, y * dims.h - fs * 1.7) + fs * 1.15} fontSize={fs} fontWeight="700" fill="#fff">{d.labelVi} {Math.round(d.score * 100)}%</text>
                        </g>
                      );
                    })}
                  </svg>
                )}
                {loading && (
                  <motion.div aria-hidden className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-neon-cyan to-transparent shadow-[0_0_24px_#5ee7ff]" initial={{ top: '0%' }} animate={{ top: ['0%', '100%', '0%'] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }} />
                )}
              </>
            ) : (
              <button type="button" onClick={() => inputRef.current?.click()} className="flex flex-col items-center gap-2 p-6 text-center">
                <UploadCloud className="h-12 w-12 text-brand-300" />
                <span className="font-semibold">Kéo thả, dán (Ctrl+V) hoặc bấm để chọn ảnh</span>
                <span className="text-xs text-brand-100/70">JPG, PNG, WEBP · tối đa 25MB</span>
              </button>
            )}
          </div>
          <input ref={inputRef} type="file" accept="image/*" className="sr-only" aria-label="Chọn ảnh" onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = ''; }} />
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <Button variant="glass" className="px-2! whitespace-nowrap max-sm:gap-1.5 max-sm:text-[13px]" icon={<ImageUp className="h-4 w-4 shrink-0" />} disabled={loading} onClick={() => inputRef.current?.click()}>{preview ? 'Đổi ảnh' : 'Chọn ảnh'}</Button>
            <Button variant="glass" className="px-2! whitespace-nowrap max-sm:gap-1.5 max-sm:text-[13px]" icon={<Camera className="h-4 w-4 shrink-0" />} disabled={loading} onClick={() => setCamera(true)}>Chụp ảnh</Button>
            <Button variant="glass" className="px-2! whitespace-nowrap max-sm:gap-1.5 max-sm:text-[13px]" icon={<ClipboardPaste className="h-4 w-4 shrink-0" />} disabled={loading} onClick={pasteFromClipboard}>Dán ảnh</Button>
          </div>
          <Button className="w-full" icon={<ScanSearch className="h-4 w-4" />} disabled={!preview || loading} loading={loading} onClick={analyze}>Nhận diện</Button>
          <CameraModal open={camera} onClose={() => setCamera(false)} onCapture={pick} />
        </GlassCard>

        <GlassCard variant="strong" className="min-h-72">
          {!result ? (
            <div className="flex h-full min-h-60 flex-col items-center justify-center gap-2 text-center text-brand-100/80"><span className="text-6xl">🔍</span><p>Kết quả nhận diện sẽ hiển thị ở đây.</p></div>
          ) : (
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div><p className="text-sm text-brand-100/75">{result.speciesLabel}</p><h2 className="text-2xl font-extrabold">{result.breed}</h2></div>
                <Badge tone="green">{Math.round(result.confidence * 100)}% tin cậy</Badge>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/15"><motion.div className="h-full rounded-full bg-gradient-to-r from-brand-300 to-neon-cyan" initial={{ width: 0 }} animate={{ width: `${result.confidence * 100}%` }} transition={{ duration: 0.9 }} /></div>
              {result.correctedFrom && <p role="status" className="rounded-2xl bg-amber-500/10 p-3 text-sm">Bước phát hiện ban đầu nhận là “{result.correctedFrom}”, AI thị giác đã xác định lại là “{result.speciesLabel}”.</p>}
              {result.species === 'other' && result.confidence <= 0.2 && <p role="status" className="rounded-2xl bg-amber-500/10 p-3 text-sm">Mình chưa thấy thú cưng rõ trong ảnh. Hãy thử ảnh chụp rõ cả con vật nhé.</p>}
              {result.traits.length > 0 && <div><p className="mb-2 text-sm font-semibold">Đặc điểm</p><div className="flex flex-wrap gap-2">{result.traits.map((t) => <Badge key={t} tone="violet">{t}</Badge>)}</div></div>}
              {result.careTips.length > 0 && <div><p className="mb-2 text-sm font-semibold">Gợi ý chăm sóc</p><ul className="space-y-1.5 text-sm">{result.careTips.map((t) => <li key={t} className="flex gap-2"><span>🐾</span>{t}</li>)}</ul></div>}
              <p className="text-[11px] text-brand-100/60">{result.provider.startsWith('yolo26l') ? `Phát hiện bằng YOLO26l${result.provider.includes('llm:') ? ', xác định giống bằng AI thị giác' : ''}. Kết quả chỉ mang tính tham khảo.` : result.provider.startsWith('llm:') ? `Kết quả do AI (${result.provider.slice(4)}) phân tích từ ảnh của bạn, chỉ mang tính tham khảo.` : 'Kết quả mang tính tham khảo (đang dùng mô hình mô phỏng, chưa kết nối AI thật).'}</p>
            </motion.div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
