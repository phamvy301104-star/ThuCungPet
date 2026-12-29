import { useAuth } from '@/store/auth';
import AdminHome from './AdminHome';
import CustomerHome from './CustomerHome';

/** Dashboard landing page: admins/staff get the full operations overview, customers get their personal one. */
export default function Dashboard() {
  const role = useAuth((s) => s.user?.role);
  return role === 'admin' || role === 'staff' ? <AdminHome /> : <CustomerHome />;
}
