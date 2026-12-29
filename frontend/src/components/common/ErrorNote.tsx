import { RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui';

export function ErrorNote({ onRetry, message = 'Không tải được dữ liệu. Hãy kiểm tra kết nối máy chủ.' }: { onRetry?: () => void; message?: string }) {
  return (
    <div className="glass flex flex-col items-center gap-3 rounded-3xl px-6 py-10 text-center">
      <span className="text-4xl">🙀</span>
      <p className="text-sm text-brand-100">{message}</p>
      {onRetry && <Button variant="glass" size="sm" icon={<RefreshCw className="h-4 w-4" />} onClick={onRetry}>Thử lại</Button>}
    </div>
  );
}
