import { AnimatePresence, motion } from 'framer-motion';
import { CalendarCheck, Check, PawPrint } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, GlassCard, Input, Select, Textarea } from '@/components/ui';
import { bookingsApi } from '@/services';
import { errorMessage } from '@/services/api';
import { useAuth } from '@/store/auth';
import { toast } from '@/store/toast';
import { petTypeOptions, timeSlots } from '@/lib/constants';
import { cn, formatMoney, todayISO } from '@/lib/format';
import { img } from '@/lib/assets';
import type { PetType, Service } from '@/types';

interface Props {
  services: Service[];
  selectedId: string;
  onSelect: (id: string) => void;
  onBooked: () => void;
}

const steps = ['Chọn dịch vụ', 'Thông tin', 'Xác nhận'];
const petPhoto: Record<PetType, string | null> = { dog: img('services/pet-dog.jpg'), cat: img('services/pet-cat.jpg'), other: null };

export function BookingPanel({ services, selectedId, onSelect, onBooked }: Props) {
  const user = useAuth((s) => s.user);
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [petType, setPetType] = useState<PetType>('dog');
  const [date, setDate] = useState(todayISO(1));
  const [slot, setSlot] = useState('13:00');
  const [petName, setPetName] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const compatible = useMemo(() => services.filter((s) => s.petTypes.includes(petType)), [services, petType]);
  const service = services.find((s) => s._id === selectedId);

  useEffect(() => {
    if (compatible.length && !compatible.some((s) => s._id === selectedId)) onSelect(compatible[0]._id);
  }, [compatible, selectedId, onSelect]);

  const submit = async () => {
    if (!user) {
      toast.info('Vui lòng đăng nhập để đặt lịch');
      navigate('/dang-nhap', { state: { from: '/dich-vu' } });
      return;
    }
    if (!service) return;
    setLoading(true);
    try {
      await bookingsApi.create({ service: service._id, petType, petName: petName || undefined, date, timeSlot: slot, note: note || undefined });
      setDone(true);
      toast.success('Đặt lịch thành công! +10 điểm tích lũy 🎉');
      onBooked();
    } catch (err) {
      toast.error(errorMessage(err));
      if (step === 3) setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setDone(false);
    setStep(1);
    setPetName('');
    setNote('');
  };

  return (
    <GlassCard variant="strong" className="space-y-4" id="dat-lich">
      <h2 className="flex items-center gap-2 text-base font-bold"><CalendarCheck className="h-5 w-5 text-brand-200" /> Đặt lịch dịch vụ</h2>

      <ol className="flex items-center justify-between text-[11px]" aria-label="Các bước đặt lịch">
        {steps.map((label, i) => {
          const n = i + 1;
          const active = step === n && !done;
          const complete = step > n || done;
          return (
            <li key={label} className="flex items-center gap-1.5">
              <span className={cn('flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold', complete ? 'bg-emerald-400 text-ink-950' : active ? 'btn-neon' : 'bg-white/25')}>
                {complete ? <Check className="h-3 w-3" /> : n}
              </span>
              <span className={active ? 'font-semibold' : 'text-white/70'}>{label}</span>
            </li>
          );
        })}
      </ol>

      <AnimatePresence mode="wait">
        {done ? (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-3 py-6 text-center">
            <p className="text-5xl">🎉</p>
            <p className="font-bold">Đã gửi yêu cầu đặt lịch!</p>
            <p className="text-sm text-white/80">Chúng tôi sẽ xác nhận trong thời gian sớm nhất.</p>
            <Button variant="glass" onClick={reset}>Đặt thêm lịch</Button>
          </motion.div>
        ) : (
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }} className="space-y-3.5">
            {step === 1 && (
              <>
                <div>
                  <p className="mb-1.5 text-xs font-medium text-white/90">Loại thú cưng</p>
                  <div className="grid grid-cols-3 gap-2">
                    {petTypeOptions.map((p) => (
                      <button key={p.key} type="button" onClick={() => setPetType(p.key)} aria-pressed={petType === p.key}
                        className={cn('relative flex flex-col items-center overflow-hidden rounded-xl border text-xs font-semibold transition', petType === p.key ? 'border-brand-300 bg-brand-300/20 shadow-sm' : 'border-white/25 bg-white/10 hover:bg-white/20')}>
                        <span className="flex h-12 w-full items-center justify-center overflow-hidden">
                          {petPhoto[p.key] ? <img src={petPhoto[p.key]!} alt="" className="h-full w-full object-cover object-top" /> : <PawPrint className="h-6 w-6 text-brand-100" />}
                        </span>
                        <span className="py-1">{p.label}</span>
                        {petType === p.key && <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-500"><Check className="h-3 w-3" /></span>}
                      </button>
                    ))}
                  </div>
                </div>
                <Select label="Dịch vụ" value={selectedId} onChange={(e) => onSelect(e.target.value)}>
                  {compatible.map((s) => <option key={s._id} value={s._id}>{s.name} – {formatMoney(s.price)}</option>)}
                </Select>
                <Input label="Chọn thời gian" type="date" min={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} />
                <div className="flex flex-wrap gap-1.5">
                  {timeSlots.map((t) => (
                    <button key={t} type="button" onClick={() => setSlot(t)} aria-pressed={slot === t}
                      className={cn('rounded-lg px-3 py-1.5 text-xs font-semibold transition', slot === t ? 'btn-neon' : 'bg-white/15 hover:bg-white/25')}>{t}</button>
                  ))}
                </div>
                <Button className="w-full" size="lg" disabled={!service || !date} onClick={() => setStep(2)}>Tiếp tục →</Button>
              </>
            )}
            {step === 2 && (
              <>
                <Input label="Tên thú cưng" value={petName} onChange={(e) => setPetName(e.target.value)} placeholder="VD: Bông" />
                <Textarea label="Ghi chú" value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="Tình trạng sức khỏe, yêu cầu đặc biệt..." />
                <div className="flex gap-2">
                  <Button variant="glass" onClick={() => setStep(1)}>Quay lại</Button>
                  <Button className="flex-1" onClick={() => setStep(3)}>Tiếp tục →</Button>
                </div>
              </>
            )}
            {step === 3 && service && (
              <>
                <dl className="space-y-2 rounded-2xl bg-white/15 p-4 text-sm">
                  {[
                    ['Dịch vụ', `${service.icon} ${service.name}`],
                    ['Thú cưng', `${petTypeOptions.find((p) => p.key === petType)?.label}${petName ? ` – ${petName}` : ''}`],
                    ['Thời gian', `${new Date(date).toLocaleDateString('vi-VN')} lúc ${slot}`],
                    ['Giá từ', formatMoney(service.price)],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3"><dt className="text-white/70">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
                  ))}
                </dl>
                <div className="flex gap-2">
                  <Button variant="glass" onClick={() => setStep(2)}>Quay lại</Button>
                  <Button className="flex-1" loading={loading} onClick={submit}>{user ? 'Xác nhận đặt lịch' : 'Đăng nhập để đặt'}</Button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
