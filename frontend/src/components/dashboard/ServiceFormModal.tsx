import { useEffect, useState, type FormEvent } from 'react';
import { Button, Input, Modal, Select, Textarea } from '@/components/ui';
import { servicesApi } from '@/services';
import { errorMessage } from '@/services/api';
import { toast } from '@/store/toast';
import { petTypeOptions, serviceCategories } from '@/lib/constants';
import { cn } from '@/lib/format';
import { ImageUpload } from '@/components/common/ImageUpload';
import type { PetType, Service } from '@/types';

/** Removes Vietnamese diacritics and spaces to build a URL-friendly slug. */
function slugify(s: string) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

const empty = { name: '', slug: '', description: '', category: 'bath' as Service['category'], petTypes: ['dog', 'cat'] as PetType[], price: '', durationMin: '60', icon: '🐾', image: '', active: true };

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  editing?: Service | null;
}

export function ServiceFormModal({ open, onClose, onSaved, editing }: Props) {
  const [form, setForm] = useState(empty);
  const [slugTouched, setSlugTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const set = (k: 'name' | 'slug' | 'description' | 'category' | 'price' | 'durationMin' | 'icon') => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (!open) return;
    setSlugTouched(!!editing);
    setForm(
      editing
        ? { name: editing.name, slug: editing.slug, description: editing.description, category: editing.category, petTypes: editing.petTypes, price: String(editing.price), durationMin: String(editing.durationMin), icon: editing.icon, image: editing.image ?? '', active: editing.active }
        : empty,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing]);

  const onNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value;
    setForm((f) => ({ ...f, name, slug: slugTouched ? f.slug : slugify(name) }));
  };

  const togglePetType = (key: PetType) => {
    setForm((f) => ({ ...f, petTypes: f.petTypes.includes(key) ? f.petTypes.filter((p) => p !== key) : [...f.petTypes, key] }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const body = {
        name: form.name, slug: form.slug || slugify(form.name), description: form.description, category: form.category,
        petTypes: form.petTypes, price: Number(form.price) || 0, durationMin: Number(form.durationMin) || 60,
        icon: form.icon || '🐾', image: form.image, active: form.active,
      };
      if (editing) {
        await servicesApi.update(editing._id, body);
        toast.success('Đã cập nhật dịch vụ');
      } else {
        await servicesApi.create(body);
        toast.success('Đã thêm dịch vụ mới');
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Chỉnh sửa dịch vụ' : 'Thêm dịch vụ mới'}>
      <form onSubmit={submit} className="space-y-3">
        <Input label="Tên dịch vụ" required value={form.name} onChange={onNameChange} placeholder="VD: Tắm & Vệ sinh" />
        <Input label="Slug (đường dẫn)" required value={form.slug} onChange={(e) => { setSlugTouched(true); set('slug')(e); }} placeholder="tam-ve-sinh" />
        <div className="grid grid-cols-2 gap-3">
          <Select label="Danh mục" value={form.category} onChange={set('category')}>
            {serviceCategories.filter((c) => c.key !== 'all').map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </Select>
          <Input label="Icon (emoji)" value={form.icon} onChange={set('icon')} placeholder="🛁" />
          <Input label="Giá (VNĐ)" type="number" min={0} required value={form.price} onChange={set('price')} />
          <Input label="Thời lượng (phút)" type="number" min={10} value={form.durationMin} onChange={set('durationMin')} />
        </div>
        <div>
          <span className="mb-1.5 block text-sm font-medium text-brand-100">Áp dụng cho</span>
          <div className="flex gap-2">
            {petTypeOptions.map((p) => (
              <button key={p.key} type="button" onClick={() => togglePetType(p.key)} className={cn('rounded-full border px-3 py-1.5 text-sm font-semibold', form.petTypes.includes(p.key) ? 'btn-neon border-transparent' : 'glass border-white/20')}>
                {p.emoji} {p.label}
              </button>
            ))}
          </div>
        </div>
        <ImageUpload label="Ảnh dịch vụ" value={form.image} onChange={(url) => setForm((f) => ({ ...f, image: url }))} />
        <Textarea label="Mô tả" value={form.description} onChange={set('description')} placeholder="Mô tả ngắn về dịch vụ..." />
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} className="h-4 w-4 rounded" />
          Đang mở bán
        </label>
        <Button type="submit" loading={loading} className="w-full">{editing ? 'Lưu thay đổi' : 'Thêm dịch vụ'}</Button>
      </form>
    </Modal>
  );
}
