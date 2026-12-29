import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { servicesApi } from '@/services';
import { errorMessage } from '@/services/api';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/store/auth';
import { toast } from '@/store/toast';
import { Reveal } from '@/components/animations';
import { Badge, Button } from '@/components/ui';
import { DataTable } from '@/pages/Admin/DataTable';
import { ServiceFormModal } from '@/components/dashboard';
import { formatMoney } from '@/lib/format';
import type { Service } from '@/types';

export default function DashboardServices() {
  const isAdmin = useAuth((s) => s.user?.role === 'admin');
  const { data, loading, error, reload } = useApi(() => servicesApi.list({ all: true }));
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);

  const openCreate = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (s: Service) => { setEditing(s); setFormOpen(true); };

  const remove = async (id: string) => {
    if (!confirm('Xóa dịch vụ này?')) return;
    try {
      await servicesApi.remove(id);
      toast.success('Đã xóa dịch vụ');
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const toggle = async (s: Service) => {
    try {
      await servicesApi.toggle(s._id, !s.active);
      toast.success('Đã cập nhật trạng thái');
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Reveal><h1 className="title-ink text-2xl font-extrabold sm:text-3xl">Quản lý dịch vụ</h1></Reveal>
        {isAdmin && <Button icon={<Plus className="h-4 w-4" />} onClick={openCreate}>Thêm dịch vụ</Button>}
      </div>
      <DataTable
        rows={data} loading={loading} error={error} onRetry={reload} rowKey={(s) => s._id} empty="Chưa có dịch vụ nào"
        columns={[
          { header: 'Dịch vụ', cell: (s) => `${s.icon} ${s.name}` },
          { header: 'Giá', cell: (s) => formatMoney(s.price) },
          { header: 'Thời lượng', cell: (s) => `${s.durationMin} phút` },
          { header: 'Trạng thái', cell: (s) => <Badge tone={s.active ? 'green' : 'red'}>{s.active ? 'Đang bán' : 'Tạm ngưng'}</Badge> },
          { header: '', cell: (s) => (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="glass" onClick={() => toggle(s)}>{s.active ? 'Tạm ngưng' : 'Kích hoạt'}</Button>
              <Button size="sm" variant="glass" icon={<Pencil className="h-4 w-4" />} onClick={() => openEdit(s)}>Sửa</Button>
              {isAdmin && <Button size="sm" variant="danger" icon={<Trash2 className="h-4 w-4" />} onClick={() => remove(s._id)}>Xóa</Button>}
            </div>
          ) },
        ]}
      />
      <ServiceFormModal open={formOpen} onClose={() => setFormOpen(false)} onSaved={reload} editing={editing} />
    </div>
  );
}
