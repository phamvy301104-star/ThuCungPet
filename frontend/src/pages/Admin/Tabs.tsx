import { adminApi, bookingsApi, contactApi, ordersApi, servicesApi } from '@/services';
import { errorMessage } from '@/services/api';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/store/auth';
import { toast } from '@/store/toast';
import { Badge, Button } from '@/components/ui';
import { bookingStatusLabel, bookingStatusTone, orderStatusLabel, orderStatusTone, paymentLabel } from '@/lib/constants';
import { formatDate, formatMoney, timeAgo } from '@/lib/format';
import { DataTable, selectClass } from './DataTable';
import type { BookingStatus, OrderStatus } from '@/types';

const run = async (fn: () => Promise<unknown>, ok: string, after: () => void) => {
  try {
    await fn();
    toast.success(ok);
    after();
  } catch (e) {
    toast.error(errorMessage(e));
  }
};

export function BookingsTab() {
  const { data, loading, error, reload } = useApi(() => bookingsApi.all());
  return (
    <DataTable rows={data} loading={loading} error={error} onRetry={reload} rowKey={(b) => b._id} empty="Chưa có lịch hẹn"
      columns={[
        { header: 'Khách hàng', cell: (b) => <div className="leading-tight"><p className="font-semibold">{b.user?.name}</p><p className="text-xs text-brand-100/70">{b.user?.email}</p></div> },
        { header: 'Dịch vụ', cell: (b) => `${b.service.icon} ${b.service.name}${b.petName ? ` (${b.petName})` : ''}` },
        { header: 'Thời gian', cell: (b) => `${formatDate(b.date)} · ${b.timeSlot}` },
        { header: 'Trạng thái', cell: (b) => <Badge tone={bookingStatusTone[b.status]}>{bookingStatusLabel[b.status]}</Badge> },
        { header: 'Cập nhật', cell: (b) => (
          <select aria-label="Cập nhật trạng thái" className={selectClass} value={b.status} onChange={(e) => run(() => bookingsApi.setStatus(b._id, e.target.value as BookingStatus), 'Đã cập nhật', reload)}>
            {Object.entries(bookingStatusLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>) },
      ]} />
  );
}

export function OrdersTab() {
  const { data, loading, error, reload } = useApi(() => ordersApi.all());
  return (
    <DataTable rows={data} loading={loading} error={error} onRetry={reload} rowKey={(o) => o._id} empty="Chưa có đơn hàng"
      columns={[
        { header: 'Mã đơn', cell: (o) => <span className="font-mono text-xs">#{o._id.slice(-8).toUpperCase()}</span> },
        { header: 'Khách hàng', cell: (o) => o.user?.name ?? '—' },
        { header: 'Sản phẩm', cell: (o) => <span className="line-clamp-2 max-w-60 text-xs">{o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}</span> },
        { header: 'Tổng tiền', cell: (o) => <b>{formatMoney(o.total)}</b> },
        { header: 'Thanh toán', cell: (o) => (
          <div className="flex flex-col items-start gap-1 leading-tight">
            <span className="text-xs">{paymentLabel[o.paymentMethod]}</span>
            {o.paymentStatus === 'paid' ? <Badge tone="green">Đã thanh toán</Badge> : (
              <>
                <Badge tone="amber">Chưa thanh toán</Badge>
                {o.paymentMethod === 'bank' && <Button size="sm" variant="glass" onClick={() => run(() => ordersApi.markPaid(o._id), 'Đã xác nhận nhận tiền', reload)}>Xác nhận đã nhận tiền</Button>}
              </>
            )}
          </div>) },
        { header: 'Trạng thái', cell: (o) => <Badge tone={orderStatusTone[o.status]}>{orderStatusLabel[o.status]}</Badge> },
        { header: 'Cập nhật', cell: (o) => (
          <select aria-label="Cập nhật trạng thái" className={selectClass} value={o.status} disabled={o.status === 'cancelled'} title={o.status === 'cancelled' ? 'Đơn đã hủy và đã hoàn tồn kho' : undefined} onChange={(e) => run(() => ordersApi.setStatus(o._id, e.target.value as OrderStatus), 'Đã cập nhật', reload)}>
            {Object.entries(orderStatusLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>) },
      ]} />
  );
}

export function ServicesTab() {
  const { data, loading, error, reload } = useApi(() => servicesApi.list({ all: true }));
  return (
    <DataTable rows={data} loading={loading} error={error} onRetry={reload} rowKey={(s) => s._id}
      columns={[
        { header: 'Dịch vụ', cell: (s) => `${s.icon} ${s.name}` },
        { header: 'Giá', cell: (s) => formatMoney(s.price) },
        { header: 'Thời lượng', cell: (s) => `${s.durationMin} phút` },
        { header: 'Trạng thái', cell: (s) => <Badge tone={s.active ? 'green' : 'red'}>{s.active ? 'Đang bán' : 'Tạm ngưng'}</Badge> },
        { header: '', cell: (s) => <Button size="sm" variant="glass" onClick={() => run(() => servicesApi.toggle(s._id, !s.active), 'Đã cập nhật', reload)}>{s.active ? 'Tạm ngưng' : 'Kích hoạt'}</Button> },
      ]} />
  );
}

export function ContactsTab() {
  const { data, loading, error, reload } = useApi(() => contactApi.list());
  return (
    <DataTable rows={data} loading={loading} error={error} onRetry={reload} rowKey={(c) => c._id} empty="Chưa có liên hệ"
      columns={[
        { header: 'Người gửi', cell: (c) => <div className="leading-tight"><p className="font-semibold">{c.name}</p><p className="text-xs text-brand-100/70">{c.phone}{c.email && ` · ${c.email}`}</p></div> },
        { header: 'Chủ đề', cell: (c) => c.subject },
        { header: 'Nội dung', cell: (c) => <span className="line-clamp-2 max-w-72 text-xs">{c.message}</span> },
        { header: 'Gửi lúc', cell: (c) => timeAgo(c.createdAt) },
        { header: '', cell: (c) => c.handled ? <Badge tone="green">Đã xử lý</Badge> : <Button size="sm" variant="glass" onClick={() => run(() => contactApi.handle(c._id), 'Đã đánh dấu xử lý', reload)}>Đã xử lý</Button> },
      ]} />
  );
}

export function UsersTab() {
  const isAdmin = useAuth((s) => s.user?.role === 'admin');
  const { data, loading, error, reload } = useApi(() => adminApi.users());
  const roleLabel: Record<string, string> = { user: 'Người dùng', staff: 'Nhân viên', admin: 'Quản trị' };
  return (
    <DataTable rows={data} loading={loading} error={error} onRetry={reload} rowKey={(u) => u._id}
      columns={[
        { header: 'Tên', cell: (u) => <span className="font-semibold">{u.name}</span> },
        { header: 'Email', cell: (u) => u.email },
        { header: 'Điểm', cell: (u) => u.points },
        { header: 'Vai trò', cell: (u) => isAdmin ? (
          <select aria-label="Vai trò" className={selectClass} value={u.role} onChange={(e) => run(() => adminApi.setRole(u._id, e.target.value as 'user' | 'admin' | 'staff'), 'Đã đổi vai trò', reload)}>
            <option value="user">Người dùng</option><option value="staff">Nhân viên</option><option value="admin">Quản trị</option>
          </select>) : <Badge tone={u.role === 'admin' ? 'violet' : u.role === 'staff' ? 'blue' : 'glass'}>{roleLabel[u.role]}</Badge> },
      ]} />
  );
}
