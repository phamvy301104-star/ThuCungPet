import { Reveal } from '@/components/animations';
import { BookingsTab } from '@/pages/Admin/Tabs';

export default function DashboardBookings() {
  return (
    <div className="space-y-6">
      <Reveal><h1 className="title-ink text-2xl font-extrabold sm:text-3xl">Quản lý lịch đặt</h1></Reveal>
      <BookingsTab />
    </div>
  );
}
