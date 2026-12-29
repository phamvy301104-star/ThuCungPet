import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { uploadMedia } from '@/lib/upload';
import { errorMessage } from '@/services/api';
import { toast } from '@/store/toast';
import { cn } from '@/lib/format';

interface Props {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  hint?: string;
  className?: string;
}

/** Single-image field: click or drag a photo, it is uploaded immediately and the returned path is stored. */
export function ImageUpload({ value, onChange, label = 'Ảnh', hint = 'JPG, PNG, WEBP · tối đa 15MB', className }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);

  const pick = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      const res = await uploadMedia(file);
      onChange(res.url);
    } catch (e) {
      toast.error(errorMessage(e, '') || (e instanceof Error ? e.message : 'Không tải được ảnh'));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div className={cn('space-y-1.5', className)}>
      <span className="block text-sm font-medium text-brand-100">{label}</span>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); void pick(e.dataTransfer.files[0]); }}
        className={cn('relative flex min-h-36 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed transition', drag ? 'border-[#a78bfa] bg-[#efe7ff]/70' : 'border-[#d9c8ff] bg-white/50')}
      >
        {value ? (
          <>
            <img src={value} alt="Ảnh đã tải lên" className="max-h-56 w-full object-contain" />
            <div className="absolute right-2 top-2 flex gap-1.5">
              <button type="button" onClick={() => input.current?.click()} aria-label="Đổi ảnh" className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ffffffe6] text-brand-700 shadow hover:bg-[#ffffff]"><ImagePlus className="h-4 w-4" /></button>
              <button type="button" onClick={() => onChange('')} aria-label="Xóa ảnh" className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ffffffe6] text-rose-600 shadow hover:bg-[#ffffff]"><Trash2 className="h-4 w-4" /></button>
            </div>
          </>
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="flex flex-col items-center gap-1.5 p-5 text-center text-sm font-semibold text-brand-700">
            <UploadCloud className="h-8 w-8 text-[#a78bfa]" />
            Kéo thả hoặc bấm để chọn ảnh
            <span className="text-xs font-normal text-[#8b7fb5]">{hint}</span>
          </button>
        )}
        {busy && <div className="absolute inset-0 flex items-center justify-center bg-[#ffffffb3] backdrop-blur-sm"><Loader2 className="h-6 w-6 animate-spin text-[#8b6cf6]" /></div>}
      </div>
      <input ref={input} type="file" accept="image/*" className="sr-only" aria-label={label} onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  );
}
