import { useEffect, useState, type FormEvent } from 'react';
import { Button, Input, Modal, Select, Textarea } from '@/components/ui';
import { productsApi } from '@/services';
import { errorMessage } from '@/services/api';
import { toast } from '@/store/toast';
import { productCategories } from '@/lib/constants';
import { ImageUpload } from '@/components/common/ImageUpload';
import type { Product, ProductCategory } from '@/types';

const empty = { name: '', category: 'food' as ProductCategory, brand: '', price: '', oldPrice: '', stock: '100', emoji: '🦴', image: '', description: '' };

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  editing?: Product | null;
}

export function ProductFormModal({ open, onClose, onSaved, editing }: Props) {
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (!open) return;
    setForm(
      editing
        ? { name: editing.name, category: editing.category, brand: editing.brand, price: String(editing.price), oldPrice: editing.oldPrice ? String(editing.oldPrice) : '', stock: String(editing.stock), emoji: editing.emoji, image: editing.image ?? '', description: '' }
        : empty,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const body = {
        name: form.name, category: form.category, brand: form.brand, price: Number(form.price) || 0,
        oldPrice: form.oldPrice ? Number(form.oldPrice) : undefined, stock: Number(form.stock) || 0,
        emoji: form.emoji || '🦴', image: form.image, description: form.description,
      };
      if (editing) {
        await productsApi.update(editing._id, body);
        toast.success('Đã cập nhật sản phẩm');
      } else {
        await productsApi.create(body);
        toast.success('Đã thêm sản phẩm mới');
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
    <Modal open={open} onClose={onClose} title={editing ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}>
      <form onSubmit={submit} className="space-y-3">
        <Input label="Tên sản phẩm" required value={form.name} onChange={set('name')} placeholder="VD: Thức ăn Royal Canin 3kg" />
        <div className="grid grid-cols-2 gap-3">
          <Select label="Danh mục" value={form.category} onChange={set('category')}>
            {productCategories.map((c) => <option key={c.key} value={c.key}>{c.emoji} {c.label}</option>)}
          </Select>
          <Input label="Thương hiệu" value={form.brand} onChange={set('brand')} placeholder="Royal Canin..." />
          <Input label="Giá bán (VNĐ)" type="number" min={0} required value={form.price} onChange={set('price')} />
          <Input label="Giá gốc (nếu giảm giá)" type="number" min={0} value={form.oldPrice} onChange={set('oldPrice')} />
          <Input label="Tồn kho" type="number" min={0} value={form.stock} onChange={set('stock')} />
          <Input label="Emoji hiển thị" value={form.emoji} onChange={set('emoji')} placeholder="🦴" />
        </div>
        <ImageUpload label="Ảnh sản phẩm" value={form.image} onChange={(url) => setForm((f) => ({ ...f, image: url }))} />
        <Textarea label="Mô tả" value={form.description} onChange={set('description')} placeholder="Thành phần, công dụng..." />
        <Button type="submit" loading={loading} className="w-full">{editing ? 'Lưu thay đổi' : 'Thêm sản phẩm'}</Button>
      </form>
    </Modal>
  );
}
