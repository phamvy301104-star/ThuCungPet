import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { petsApi } from '@/services';
import { errorMessage } from '@/services/api';
import { useApi } from '@/hooks/useApi';
import { useAuth } from '@/store/auth';
import { toast } from '@/store/toast';
import { Reveal } from '@/components/animations';
import { Badge, Button } from '@/components/ui';
import { DataTable } from '@/pages/Admin/DataTable';
import { PostPetModal } from '@/pages/PetMarketplace/PostPetModal';
import { speciesOptions } from '@/lib/constants';
import { formatMoney } from '@/lib/format';
import type { PetListing } from '@/types';

export default function DashboardPets() {
  const isAdmin = useAuth((s) => s.user?.role === 'admin');
  const { data, loading, error, reload } = useApi(() => petsApi.list({ page: 1, limit: 50, sort: 'newest' }));
  const speciesLabel = (key: string) => speciesOptions.find((s) => s.key === key)?.label ?? key;
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<PetListing | null>(null);

  const openCreate = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (p: PetListing) => { setEditing(p); setFormOpen(true); };

  const remove = async (id: string) => {
    if (!confirm('Xóa tin đăng thú cưng này?')) return;
    try {
      await petsApi.remove(id);
      toast.success('Đã xóa tin đăng');
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Reveal><h1 className="title-ink text-2xl font-extrabold sm:text-3xl">Quản lý thú cưng</h1></Reveal>
        {isAdmin && <Button icon={<Plus className="h-4 w-4" />} onClick={openCreate}>Thêm thú cưng</Button>}
      </div>
      <DataTable
        rows={data?.items ?? null} loading={loading} error={error} onRetry={reload} rowKey={(p) => p._id} empty="Chưa có tin đăng thú cưng"
        columns={[
          { header: 'Thú cưng', cell: (p) => <span className="flex items-center gap-2">{p.image ? <img src={p.image} className="h-9 w-9 rounded-xl object-cover" alt="" /> : <span className="text-2xl">{p.emoji}</span>}<span className="font-semibold">{p.name}</span></span> },
          { header: 'Loài', cell: (p) => speciesLabel(p.species) },
          { header: 'Người bán', cell: (p) => <span className="text-xs">{p.sellerName}{p.verified && ' ✔️'}</span> },
          { header: 'Giá', cell: (p) => formatMoney(p.price) },
          { header: 'Nổi bật', cell: (p) => p.featured ? <Badge tone="violet">Nổi bật</Badge> : <Badge tone="glass">Thường</Badge> },
          { header: '', cell: (p) => isAdmin ? (
            <div className="flex gap-2">
              <Button size="sm" variant="glass" icon={<Pencil className="h-4 w-4" />} onClick={() => openEdit(p)}>Sửa</Button>
              <Button size="sm" variant="danger" icon={<Trash2 className="h-4 w-4" />} onClick={() => remove(p._id)}>Xóa</Button>
            </div>
          ) : <span className="text-xs text-brand-100/60">Chỉ xem</span> },
        ]}
      />
      <PostPetModal open={formOpen} onClose={() => setFormOpen(false)} onCreated={reload} editing={editing} />
    </div>
  );
}
