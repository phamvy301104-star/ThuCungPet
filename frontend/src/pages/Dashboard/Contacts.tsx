import { Reveal } from '@/components/animations';
import { ContactsTab } from '@/pages/Admin/Tabs';

export default function DashboardContacts() {
  return (
    <div className="space-y-6">
      <Reveal><h1 className="title-ink text-2xl font-extrabold sm:text-3xl">Liên hệ khách hàng</h1></Reveal>
      <ContactsTab />
    </div>
  );
}
