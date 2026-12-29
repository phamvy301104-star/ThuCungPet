import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';
import type { Role } from '@/types';

const Home = lazy(() => import('@/pages/Home'));
const Services = lazy(() => import('@/pages/Services'));
const ServiceDetail = lazy(() => import('@/pages/Services/ServiceDetail'));
const PetMarketplace = lazy(() => import('@/pages/PetMarketplace'));
const PetDetail = lazy(() => import('@/pages/PetMarketplace/PetDetail'));
const Community = lazy(() => import('@/pages/Community'));
const Shop = lazy(() => import('@/pages/Shop'));
const ProductDetail = lazy(() => import('@/pages/Shop/ProductDetail'));
const Contact = lazy(() => import('@/pages/Contact'));
const Cart = lazy(() => import('@/pages/Cart'));
const Profile = lazy(() => import('@/pages/Profile'));
const Admin = lazy(() => import('@/pages/Admin'));
const AIChat = lazy(() => import('@/pages/AIChat'));
const PetRecognition = lazy(() => import('@/pages/PetRecognition'));
const Login = lazy(() => import('@/pages/Auth/Login'));
const Register = lazy(() => import('@/pages/Auth/Register'));
const NotFound = lazy(() => import('@/pages/NotFound'));

const DashboardHome = lazy(() => import('@/pages/Dashboard'));
const DashboardOrders = lazy(() => import('@/pages/Dashboard/Orders'));
const DashboardBookings = lazy(() => import('@/pages/Dashboard/Bookings'));
const DashboardServices = lazy(() => import('@/pages/Dashboard/Services'));
const DashboardPets = lazy(() => import('@/pages/Dashboard/Pets'));
const DashboardProducts = lazy(() => import('@/pages/Dashboard/Products'));
const DashboardCustomers = lazy(() => import('@/pages/Dashboard/Customers'));
const DashboardRevenue = lazy(() => import('@/pages/Dashboard/Revenue'));
const DashboardAiChatbot = lazy(() => import('@/pages/Dashboard/AiChatbot'));
const DashboardAiRecognition = lazy(() => import('@/pages/Dashboard/AiRecognition'));
const DashboardContacts = lazy(() => import('@/pages/Dashboard/Contacts'));
const DashboardPostModeration = lazy(() => import('@/pages/Dashboard/ContentModeration'));
const DashboardReports = lazy(() => import('@/pages/Dashboard/Reports'));
const DashboardSettings = lazy(() => import('@/pages/Dashboard/Settings'));

const staffAdmin: Role[] = ['admin', 'staff'];

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'dich-vu', element: <Services /> },
      { path: 'dich-vu/:id', element: <ServiceDetail /> },
      { path: 'thu-cung', element: <PetMarketplace /> },
      { path: 'thu-cung/:id', element: <PetDetail /> },
      { path: 'cong-dong', element: <Community /> },
      { path: 'cua-hang', element: <Shop /> },
      { path: 'cua-hang/:id', element: <ProductDetail /> },
      { path: 'lien-he', element: <Contact /> },
      { path: 'gio-hang', element: <Cart /> },
      { path: 'ai-chat', element: <AIChat /> },
      { path: 'nhan-dien', element: <PetRecognition /> },
      { path: 'ho-so', element: <ProtectedRoute><Profile /></ProtectedRoute> },
      { path: 'quan-tri', element: <ProtectedRoute role={staffAdmin}><Admin /></ProtectedRoute> },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    // Role-aware back-office shell: admins/staff manage the whole system, customers see their own data.
    path: 'tong-quan',
    element: <ProtectedRoute><DashboardLayout /></ProtectedRoute>,
    children: [
      { index: true, element: <DashboardHome /> },
      { path: 'don-hang', element: <ProtectedRoute role={staffAdmin}><DashboardOrders /></ProtectedRoute> },
      { path: 'lich-dich-vu', element: <ProtectedRoute role={staffAdmin}><DashboardBookings /></ProtectedRoute> },
      { path: 'dich-vu', element: <ProtectedRoute role={staffAdmin}><DashboardServices /></ProtectedRoute> },
      { path: 'thu-cung', element: <ProtectedRoute role={staffAdmin}><DashboardPets /></ProtectedRoute> },
      { path: 'san-pham', element: <ProtectedRoute role={staffAdmin}><DashboardProducts /></ProtectedRoute> },
      { path: 'khach-hang', element: <ProtectedRoute role={staffAdmin}><DashboardCustomers /></ProtectedRoute> },
      { path: 'doanh-thu', element: <ProtectedRoute role={staffAdmin}><DashboardRevenue /></ProtectedRoute> },
      { path: 'ai-chatbot', element: <ProtectedRoute role={staffAdmin}><DashboardAiChatbot /></ProtectedRoute> },
      { path: 'ai-nhan-dien', element: <ProtectedRoute role={staffAdmin}><DashboardAiRecognition /></ProtectedRoute> },
      { path: 'lien-he', element: <ProtectedRoute role={staffAdmin}><DashboardContacts /></ProtectedRoute> },
      { path: 'duyet-bai', element: <ProtectedRoute role="admin"><DashboardPostModeration /></ProtectedRoute> },
      { path: 'bao-cao', element: <ProtectedRoute role={staffAdmin}><DashboardReports /></ProtectedRoute> },
      { path: 'cai-dat', element: <DashboardSettings /> },
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      { path: 'dang-nhap', element: <Login /> },
      { path: 'dang-ky', element: <Register /> },
    ],
  },
]);
