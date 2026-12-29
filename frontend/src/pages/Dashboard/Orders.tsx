import { Reveal } from '@/components/animations';
import { OrdersTab } from '@/pages/Admin/Tabs';

export default function DashboardOrders() {
  return (
    <div className="space-y-6">
      <Reveal><h1 className="title-ink text-2xl font-extrabold sm:text-3xl">Quản lý đơn hàng</h1></Reveal>
      <OrdersTab />
    </div>
  );
}
