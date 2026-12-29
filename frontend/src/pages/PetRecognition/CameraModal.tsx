import { useEffect, useRef, useState } from 'react';
import { Camera, Loader2, SwitchCamera } from 'lucide-react';
import { Button, Modal } from '@/components/ui';
import { cn } from '@/lib/format';

type Facing = 'environment' | 'user';

function cameraError(e: unknown) {
  const name = e instanceof DOMException ? e.name : '';
  if (name === 'NotAllowedError') return 'Bạn chưa cho phép dùng camera. Hãy bật quyền camera cho trang này trong trình duyệt rồi thử lại.';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'Không tìm thấy camera trên thiết bị này.';
  if (name === 'NotReadableError') return 'Camera đang được ứng dụng khác sử dụng. Hãy đóng ứng dụng đó rồi thử lại.';
  return 'Không mở được camera. Bạn có thể chọn hoặc dán ảnh thay thế.';
}

function CameraView({ onCapture }: { onCapture: (file: File) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [facing, setFacing] = useState<Facing>('environment');
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false);
  const [mirrored, setMirrored] = useState(false);
  const [canSwitch, setCanSwitch] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    let stream: MediaStream | undefined;
    setReady(false);
    setError('');

    void (async () => {
      // Browsers only expose the camera on HTTPS or localhost.
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('Trình duyệt chỉ cho dùng camera khi trang chạy qua HTTPS hoặc localhost.');
        return;
      }
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
        if (cancelled) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        setMirrored(s.getVideoTracks()[0]?.getSettings().facingMode !== 'environment');
        if (videoRef.current) videoRef.current.srcObject = s;
        const devices = await navigator.mediaDevices.enumerateDevices();
        if (!cancelled) setCanSwitch(devices.filter((d) => d.kind === 'videoinput').length > 1);
      } catch (e) {
        if (!cancelled) setError(cameraError(e));
      }
    })();

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [facing, attempt]);

  const capture = () => {
    const video = videoRef.current;
    if (!video?.videoWidth) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d', { willReadFrequently: true })!.drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) onCapture(new File([blob], `chup-${Date.now()}.jpg`, { type: 'image/jpeg' }));
      else setError('Không chụp được ảnh, vui lòng thử lại.');
    }, 'image/jpeg', 0.92);
  };

  if (error) {
    return (
      <div className="space-y-4 py-6 text-center">
        <p role="alert" className="text-sm">{error}</p>
        <Button variant="glass" onClick={() => setAttempt((n) => n + 1)}>Thử lại</Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl bg-[#1e1838]">
        <video ref={videoRef} autoPlay playsInline muted aria-label="Hình ảnh từ camera" onLoadedData={() => setReady(true)} className={cn('h-full w-full object-contain', mirrored && '-scale-x-100')} />
        {!ready && <Loader2 role="status" aria-label="Đang mở camera" className="absolute h-8 w-8 animate-spin text-[#ffffff]" />}
      </div>
      <div className="flex gap-3">
        {canSwitch && <Button variant="glass" icon={<SwitchCamera className="h-4 w-4" />} onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}>Đổi camera</Button>}
        <Button className="flex-1" icon={<Camera className="h-4 w-4" />} disabled={!ready} onClick={capture}>Chụp</Button>
      </div>
    </div>
  );
}

export function CameraModal({ open, onClose, onCapture }: { open: boolean; onClose: () => void; onCapture: (file: File) => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Chụp ảnh thú cưng">
      <CameraView onCapture={onCapture} />
    </Modal>
  );
}
