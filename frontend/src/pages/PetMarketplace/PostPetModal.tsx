import { useEffect, useState, type FormEvent } from 'react';
import { Button, Input, Modal, Select, Textarea } from '@/components/ui';
import { petsApi } from '@/services';
import { errorMessage } from '@/services/api';
import { toast } from '@/store/toast';
import { speciesOptions } from '@/lib/constants';
import { ImageUpload } from '@/components/common/ImageUpload';
import type { PetListing, Species } from '@/types';

const emojiBySpecies: Record<Species, string> = { dog: '🐶', cat: '🐱', rabbit: '🐰', bird: '🦜', other: '🐹' };

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  /** When set, the modal edits this listing instead of creating a new one. */
  editing?: PetListing | null;
}

export function PostPetModal({ open, onClose, onCreated, editing }: Props) {
  const empty = { name: '', species: 'dog' as Species, breed: '', ageMonths: '2', gender: 'unknown', price: '', location: '', description: '', image: '' };
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (!open) return;
    setForm(
      editing
        ? { name: editing.name, species: editing.species, breed: editing.breed, ageMonths: String(editing.ageMonths), gender: editing.gender, price: String(editing.price), location: editing.location, description: editing.description, image: editing.image ?? '' }
        : empty,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const body = {
        name: form.name, species: form.species, breed: form.breed, ageMonths: Number(form.ageMonths) || 0,
        gender: form.gender as 'male' | 'female' | 'unknown', price: Number(form.price), location: form.location || 'Toàn quốc',
        description: form.description, emoji: emojiBySpecies[form.species], image: form.image,
      };
      if (editing) {
        await petsApi.update(editing._id, body);
        toast.success('Đã cập nhật thú cưng');
      } else {
        const created = await petsApi.create(body);
        toast.success(created.approval === 'pending' ? 'Đã gửi tin bán, đang chờ quản trị viên duyệt ⏳' : 'Đã đăng bán thú cưng 🎉');
      }
      setForm(empty);
      onCreated();
      onClose();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Chỉnh sửa thú cưng' : 'Đăng bán thú cưng'}>
      <form onSubmit={submit} className="space-y-3">
        <Input label="Tên / tiêu đề" required value={form.name} onChange={set('name')} placeholder="VD: Corgi Pembroke 3 tháng" />
        <div className="grid grid-cols-2 gap-3">
          <Select label="Loài" value={form.species} onChange={set('species')}>
            {speciesOptions.filter((s) => s.key !== 'all').map((s) => <option key={s.key} value={s.key}>{s.emoji} {s.label}</option>)}
          </Select>
          <Input label="Giống" value={form.breed} onChange={set('breed')} placeholder="Corgi, Poodle..." />
          <Input label="Tuổi (tháng)" type="number" min={0} value={form.ageMonths} onChange={set('ageMonths')} />
          <Select label="Giới tính" value={form.gender} onChange={set('gender')}>
            <option value="unknown">Không xác định</option><option value="male">Đực</option><option value="female">Cái</option>
          </Select>
          <Input label="Giá (VNĐ)" type="number" min={0} required value={form.price} onChange={set('price')} />
          <Input label="Khu vực" value={form.location} onChange={set('location')} placeholder="TP. Hồ Chí Minh" />
        </div>
        <ImageUpload label="Ảnh thú cưng" value={form.image} onChange={(url) => setForm((f) => ({ ...f, image: url }))} />
        <Textarea label="Mô tả" value={form.description} onChange={set('description')} placeholder="Tình trạng sức khỏe, tiêm phòng, tính cách..." />
        <Button type="submit" loading={loading} className="w-full">{editing ? 'Lưu thay đổi' : 'Đăng tin'}</Button>
      </form>
    </Modal>
  );
}
