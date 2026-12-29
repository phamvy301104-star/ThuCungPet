import { useState } from 'react';
import { Reveal } from '@/components/animations';
import { Chip } from '@/components/ui';
import { OverviewTab } from './OverviewTab';
import { BookingsTab, ContactsTab, OrdersTab, ServicesTab, UsersTab } from './Tabs';

const tabs = [
  { key: 'overview', label: '📊 Tổng quan', view: <OverviewTab /> },
  { key: 'bookings', label: '📅 Lịch hẹn', view: <BookingsTab /> },
  { key: 'orders', label: '📦 Đơn hàng', view: <OrdersTab /> },
  { key: 'services', label: '🛁 Dịch vụ', view: <ServicesTab /> },
  { key: 'contacts', label: '✉️ Liên hệ', view: <ContactsTab /> },
  { key: 'users', label: '👥 Người dùng', view: <UsersTab /> },
];

export default function Admin() {
  const [active, setActive] = useState('overview');
  return (
    <div className="space-y-6">
      <Reveal><h1 className="title-ink text-2xl font-extrabold sm:text-3xl">Quản trị DichVuPet</h1></Reveal>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist">
        {tabs.map((t) => <Chip key={t.key} active={active === t.key} onClick={() => setActive(t.key)}>{t.label}</Chip>)}
      </div>
      <div key={active}>{tabs.find((t) => t.key === active)?.view}</div>
    </div>
  );
}
