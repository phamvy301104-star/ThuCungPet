import { Reveal } from '@/components/animations';
import { UsersTab } from '@/pages/Admin/Tabs';

export default function DashboardCustomers() {
  return (
    <div className="space-y-6">
      <Reveal><h1 className="title-ink text-2xl font-extrabold sm:text-3xl">Quản lý khách hàng</h1></Reveal>
      <UsersTab />
    </div>
  );
}
