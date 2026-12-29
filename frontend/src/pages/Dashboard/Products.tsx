import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { productsApi } from '@/services';
import { errorMessage } from '@/services/api';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/store/auth';
import { toast } from '@/store/toast';
import { Reveal } from '@/components/animations';
import { Badge, Button } from '@/components/ui';
import { DataTable } from '@/pages/Admin/DataTable';
import { ProductFormModal } from '@/components/dashboard';
import { productCategories } from '@/lib/constants';
import { formatMoney } from '@/lib/format';
import type { Product } from '@/types';

export default function DashboardProducts() {
  const isAdmin = useAuth((s) => s.user?.role === 'admin');
  const { data, loading, error, reload } = useApi(() => productsApi.list({ page: 1, limit: 50, sort: 'newest' }));
  const categoryLabel = (key: string) => productCategories.find((c) => c.key === key)?.label ?? key;
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const openCreate = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (p: Product) => { setEditing(p); setFormOpen(true); };

  const remove = async (id: string) => {
    if (!confirm('Xóa sản phẩm này?')) return;
    try {
      await productsApi.remove(id);
      toast.success('Đã xóa sản phẩm');
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Reveal><h1 className="title-ink text-2xl font-extrabold sm:text-3xl">Quản lý sản phẩm</h1></Reveal>
        {isAdmin && <Button icon={<Plus className="h-4 w-4" />} onClick={openCreate}>Thêm sản phẩm</Button>}
      </div>
      <DataTable
        rows={data?.items ?? null} loading={loading} error={error} onRetry={reload} rowKey={(p) => p._id} empty="Chưa có sản phẩm"
        columns={[
          { header: 'Sản phẩm', cell: (p) => <span className="flex items-center gap-2">{p.image ? <img src={p.image} className="h-9 w-9 rounded-xl object-cover" alt="" /> : <span className="text-2xl">{p.emoji}</span>}<span className="font-semibold">{p.name}</span></span> },
          { header: 'Danh mục', cell: (p) => categoryLabel(p.category) },
          { header: 'Giá', cell: (p) => formatMoney(p.price) },
          { header: 'Tồn kho', cell: (p) => <Badge tone={p.stock === 0 ? 'red' : p.stock < 10 ? 'amber' : 'green'}>{p.stock}</Badge> },
          { header: '', cell: (p) => isAdmin ? (
            <div className="flex gap-2">
              <Button size="sm" variant="glass" icon={<Pencil className="h-4 w-4" />} onClick={() => openEdit(p)}>Sửa</Button>
              <Button size="sm" variant="danger" icon={<Trash2 className="h-4 w-4" />} onClick={() => remove(p._id)}>Xóa</Button>
            </div>
          ) : <span className="text-xs text-brand-100/60">Chỉ xem</span> },
        ]}
      />
      <ProductFormModal open={formOpen} onClose={() => setFormOpen(false)} onSaved={reload} editing={editing} />
    </div>
  );
}
