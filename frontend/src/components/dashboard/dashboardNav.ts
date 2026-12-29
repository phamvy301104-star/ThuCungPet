import {
  BarChart3, Bot, CalendarCheck, FileBarChart, LayoutDashboard, ListChecks, MessageSquare, Package, PawPrint,
  ScanSearch, Settings, ShieldCheck, ShoppingBag, Sparkles, UserRound, Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { Role } from '@/types';

export interface DashboardNavLeaf {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
  adminOnly?: boolean;
}

export interface DashboardNavGroup {
  label: string;
  icon: LucideIcon;
  children: DashboardNavLeaf[];
}

export type DashboardNavEntry = DashboardNavLeaf | DashboardNavGroup;

export const isNavGroup = (entry: DashboardNavEntry): entry is DashboardNavGroup => 'children' in entry;

/** Back-office navigation for admins and staff: full operational control of the system. */
const staffAdminNav: DashboardNavEntry[] = [
  { to: '/tong-quan', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/tong-quan/don-hang', label: 'Đơn hàng', icon: ShoppingBag },
  { to: '/tong-quan/lich-dich-vu', label: 'Lịch dịch vụ', icon: CalendarCheck },
  { to: '/tong-quan/dich-vu', label: 'Dịch vụ', icon: ListChecks },
  { to: '/tong-quan/thu-cung', label: 'Thú cưng', icon: PawPrint },
  { to: '/tong-quan/san-pham', label: 'Sản phẩm', icon: Package },
  { to: '/tong-quan/khach-hang', label: 'Khách hàng', icon: Users },
  { to: '/tong-quan/doanh-thu', label: 'Doanh thu', icon: BarChart3 },
  {
    label: 'AI & Tiện ích',
    icon: Bot,
    children: [
      { to: '/tong-quan/ai-chatbot', label: 'AI Chatbot', icon: Sparkles },
      { to: '/tong-quan/ai-nhan-dien', label: 'AI Nhận diện', icon: ScanSearch },
      { to: '/tong-quan/lien-he', label: 'Liên hệ khách hàng', icon: MessageSquare },
    ],
  },
  { to: '/tong-quan/duyet-bai', label: 'Duyệt nội dung', icon: ShieldCheck, adminOnly: true },
  { to: '/tong-quan/bao-cao', label: 'Báo cáo', icon: FileBarChart },
  { to: '/tong-quan/cai-dat', label: 'Cài đặt', icon: Settings },
];

/** Customer navigation: personal profile, pets, shopping and bookings. */
const customerNav: DashboardNavEntry[] = [
  { to: '/tong-quan', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/ho-so', label: 'Hồ sơ của tôi', icon: UserRound },
  { to: '/thu-cung', label: 'Thú cưng', icon: PawPrint },
  { to: '/dich-vu', label: 'Lịch dịch vụ', icon: CalendarCheck },
  { to: '/cua-hang', label: 'Cửa hàng', icon: ShoppingBag },
  {
    label: 'AI & Tiện ích',
    icon: Bot,
    children: [
      { to: '/ai-chat', label: 'AI Chatbot', icon: Sparkles },
      { to: '/nhan-dien', label: 'AI Nhận diện', icon: ScanSearch },
    ],
  },
];

export function dashboardNavFor(role: Role): DashboardNavEntry[] {
  if (role === 'user') return customerNav;
  return staffAdminNav.filter((e) => isNavGroup(e) || !e.adminOnly || role === 'admin');
}
