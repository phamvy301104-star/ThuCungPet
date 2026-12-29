import Profile from '@/pages/Profile';
import { useAuth } from '@/store/auth';
import { SocialLinksCard } from './SocialLinksCard';
import { BankAccountCard } from './BankAccountCard';

export default function DashboardSettings() {
  const role = useAuth((s) => s.user?.role);
  return (
    <div className="space-y-6">
      <Profile />
      {role === 'admin' && <BankAccountCard />}
      {role === 'admin' && <SocialLinksCard />}
    </div>
  );
}
