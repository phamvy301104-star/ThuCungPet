import { Link } from 'react-router-dom';
import { Bot, MessageCircle } from 'lucide-react';
import { dashboardApi } from '@/services';
import { useApi } from '@/hooks/useApi';
import { GlassCard, Skeleton } from '@/components/ui';
import { ErrorNote } from '@/components/common/ErrorNote';

/** Short, data-driven tips derived from the live reports endpoint (no fixed copy). */
function buildTips(report: { pendingContacts: number; lowStockCount: number; orderStatus: Partial<Record<string, number>> }) {
  const tips: string[] = [];
  if (report.lowStockCount > 0) tips.push(`📦 ${report.lowStockCount} sản phẩm sắp hết hàng, cân nhắc nhập thêm.`);
  if ((report.orderStatus.pending ?? 0) > 0) tips.push(`🧾 ${report.orderStatus.pending} đơn hàng đang chờ xử lý.`);
  if (report.pendingContacts > 0) tips.push(`✉️ ${report.pendingContacts} liên hệ khách hàng chưa được phản hồi.`);
  if (!tips.length) tips.push('✅ Hệ thống đang hoạt động ổn định, không có cảnh báo nào.');
  return tips.slice(0, 3);
}

export function AiInsightsCard() {
  const { data, loading, error, reload } = useApi(() => dashboardApi.reports());
  return (
    <GlassCard variant="strong" className="flex h-full flex-col">
      <div className="mb-3 flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-300 to-pink-400"><Bot className="h-5 w-5" /></span>
        <div className="leading-tight"><p className="font-bold">Gợi ý từ PetCare AI</p><p className="text-xs text-brand-100/70">Dựa trên dữ liệu hệ thống hiện tại</p></div>
      </div>
      {error ? <ErrorNote onRetry={reload} /> : loading || !data ? <Skeleton className="h-28" /> : (
        <ul className="mb-4 flex-1 space-y-2.5 text-sm">
          {buildTips(data).map((t) => <li key={t} className="flex gap-2 leading-snug"><span>✅</span><span>{t}</span></li>)}
        </ul>
      )}
      <Link to="/tong-quan/ai-chatbot" className="btn-neon mt-auto flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold">
        <MessageCircle className="h-4 w-4" />Phân tích chi tiết
      </Link>
    </GlassCard>
  );
}
