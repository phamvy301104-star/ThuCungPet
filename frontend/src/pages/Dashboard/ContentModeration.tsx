import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { petsApi, postsApi } from '@/services';
import { errorMessage } from '@/services/api';
import { useApi } from '@/hooks/useApi';
import { toast } from '@/store/toast';
import { Reveal } from '@/components/animations';
import { Badge, Button, Chip } from '@/components/ui';
import { DataTable } from '@/pages/Admin/DataTable';
import { postCategories, speciesOptions } from '@/lib/constants';
import { formatMoney, timeAgo } from '@/lib/format';
import { img } from '@/lib/assets';
import type { ApprovalStatus } from '@/types';

type Section = 'posts' | 'pets';

const tabs: { key: ApprovalStatus | 'all'; label: string }[] = [
  { key: 'pending', label: 'Chờ duyệt' },
  { key: 'approved', label: 'Đã duyệt' },
  { key: 'rejected', label: 'Từ chối' },
  { key: 'all', label: 'Tất cả' },
];

const statusTone = { pending: 'amber', approved: 'green', rejected: 'red' } as const;
const statusLabel = { pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Từ chối' } as const;
const authorRoleLabel: Record<string, string> = { admin: 'Quản trị', staff: 'Nhân viên', user: 'Khách hàng' };
const kindLabel: Record<string, string> = { post: 'Bài viết', pet: 'Bán thú cưng', product: 'Bán sản phẩm', poll: 'Thăm dò' };

function Actions({ status, onSet }: { status: ApprovalStatus; onSet: (s: ApprovalStatus) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {status !== 'approved' && <Button size="sm" variant="glass" icon={<Check className="h-4 w-4" />} onClick={() => onSet('approved')}>Duyệt</Button>}
      {status !== 'rejected' && <Button size="sm" variant="danger" icon={<X className="h-4 w-4" />} onClick={() => onSet('rejected')}>Từ chối</Button>}
    </div>
  );
}

export default function DashboardContentModeration() {
  const [section, setSection] = useState<Section>('posts');
  const [tab, setTab] = useState<ApprovalStatus | 'all'>('pending');
  const posts = useApi(() => (section === 'posts' ? postsApi.moderationList(tab) : Promise.resolve([])), [section, tab]);
  const pets = useApi(() => (section === 'pets' ? petsApi.moderationList(tab) : Promise.resolve([])), [section, tab]);

  const run = async (fn: () => Promise<unknown>, status: ApprovalStatus, reload: () => void) => {
    try {
      await fn();
      toast.success(status === 'approved' ? 'Đã duyệt' : status === 'rejected' ? 'Đã từ chối' : 'Đã cập nhật');
      reload();
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  return (
    <div className="space-y-6">
      <Reveal>
        <div className="space-y-1">
          <h1 className="title-ink text-2xl font-extrabold sm:text-3xl">Duyệt nội dung</h1>
          <p className="text-sm text-ink-800/80">Bài viết cộng đồng và tin bán thú cưng của nhân viên, khách hàng chỉ hiển thị công khai sau khi được duyệt ở đây.</p>
        </div>
      </Reveal>
      <div className="flex flex-wrap gap-2">
        <Chip active={section === 'posts'} onClick={() => setSection('posts')}>📝 Bài viết cộng đồng</Chip>
        <Chip active={section === 'pets'} onClick={() => setSection('pets')}>🐾 Tin bán thú cưng</Chip>
      </div>
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => <Chip key={t.key} active={tab === t.key} onClick={() => setTab(t.key)} className="px-3 py-1.5 text-xs">{t.label}</Chip>)}
      </div>

      {section === 'posts' ? (
        <DataTable
          rows={posts.data} loading={posts.loading} error={posts.error} onRetry={posts.reload} rowKey={(p) => p._id} empty="Không có bài viết nào"
          columns={[
            { header: 'Tác giả', cell: (p) => (
              <div className="flex items-center gap-2">
                <img src={p.author.avatar || img('community/av-composer.jpg')} className="h-8 w-8 rounded-full object-cover" alt="" />
                <div className="leading-tight"><p className="font-semibold">{p.author.name}</p><p className="text-xs text-brand-100/70">{authorRoleLabel[p.author.role ?? 'user'] ?? p.author.role}</p></div>
              </div>
            ) },
            { header: 'Nội dung', cell: (p) => (
              <div className="flex items-center gap-2">
                {p.images[0] && <img src={p.images[0]} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />}
                {p.video && <span className="shrink-0 text-lg" title="Có video">🎬</span>}
                <span className="line-clamp-2 block max-w-72 text-xs">{p.content}</span>
              </div>
            ) },
            { header: 'Loại', cell: (p) => <Badge tone="violet">{kindLabel[p.kind ?? 'post']}</Badge> },
            { header: 'Chủ đề', cell: (p) => postCategories.find((c) => c.key === p.category)?.label ?? p.category },
            { header: 'Đăng lúc', cell: (p) => timeAgo(p.createdAt) },
            { header: 'Trạng thái', cell: (p) => <Badge tone={statusTone[p.status]}>{statusLabel[p.status]}</Badge> },
            { header: '', cell: (p) => <Actions status={p.status} onSet={(s) => run(() => postsApi.setStatus(p._id, s), s, posts.reload)} /> },
          ]}
        />
      ) : (
        <DataTable
          rows={pets.data} loading={pets.loading} error={pets.error} onRetry={pets.reload} rowKey={(p) => p._id} empty="Không có tin bán thú cưng nào"
          columns={[
            { header: 'Thú cưng', cell: (p) => <span className="flex items-center gap-2">{p.image ? <img src={p.image} className="h-10 w-10 rounded-xl object-cover" alt="" /> : <span className="text-2xl">{p.emoji}</span>}<span className="font-semibold">{p.name}</span></span> },
            { header: 'Loài', cell: (p) => speciesOptions.find((s) => s.key === p.species)?.label ?? p.species },
            { header: 'Người bán', cell: (p) => <span className="text-xs">{p.sellerName}</span> },
            { header: 'Giá', cell: (p) => formatMoney(p.price) },
            { header: 'Trạng thái', cell: (p) => <Badge tone={statusTone[p.approval ?? 'approved']}>{statusLabel[p.approval ?? 'approved']}</Badge> },
            { header: '', cell: (p) => <Actions status={p.approval ?? 'approved'} onSet={(s) => run(() => petsApi.setApproval(p._id, s), s, pets.reload)} /> },
          ]}
        />
      )}
    </div>
  );
}
