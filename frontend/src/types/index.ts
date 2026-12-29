export type PetType = 'dog' | 'cat' | 'other';
export type Species = 'dog' | 'cat' | 'rabbit' | 'bird' | 'other';

export type Role = 'user' | 'admin' | 'staff';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone: string;
  address: string;
  avatar: string;
  points: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Service {
  _id: string;
  name: string;
  slug: string;
  description: string;
  category: 'bath' | 'grooming' | 'nails' | 'health' | 'spa';
  petTypes: PetType[];
  price: number;
  durationMin: number;
  icon: string;
  image?: string;
  active: boolean;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface Booking {
  _id: string;
  service: Service;
  user?: { _id: string; name: string; email: string; phone?: string; avatar?: string };
  petType: PetType;
  petName: string;
  date: string;
  timeSlot: string;
  note: string;
  status: BookingStatus;
  createdAt: string;
}

export interface PetListing {
  _id: string;
  name: string;
  species: Species;
  breed: string;
  ageMonths: number;
  gender: 'male' | 'female' | 'unknown';
  price: number;
  location: string;
  description: string;
  emoji: string;
  image?: string;
  sellerAvatar?: string;
  sellerReviews: number;
  sellerType: 'shop' | 'personal';
  sellerName: string;
  sellerRating: number;
  verified: boolean;
  featured: boolean;
  approval?: ApprovalStatus;
}

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export type ProductCategory = 'food' | 'toys' | 'bed' | 'grooming' | 'accessories' | 'health';

export interface Product {
  _id: string;
  name: string;
  category: ProductCategory;
  brand: string;
  forPet: PetType[];
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  stock: number;
  emoji: string;
  image?: string;
  featured: boolean;
  description?: string;
}

export interface OrderItem {
  product: string;
  name: string;
  price: number;
  quantity: number;
}

export type OrderStatus = 'pending' | 'processing' | 'shipping' | 'delivered' | 'cancelled';
export type PaymentMethod = 'cod' | 'card' | 'momo' | 'vnpay' | 'bank';

export interface Order {
  _id: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'unpaid' | 'paid';
  paymentRef?: string;
  status: OrderStatus;
  createdAt: string;
  user?: { name: string; email: string; avatar?: string };
}

export interface PostAuthor {
  _id: string;
  name: string;
  avatar?: string;
  role?: string;
  verified?: boolean;
}

export interface Comment {
  _id: string;
  author: PostAuthor;
  content: string;
  createdAt: string;
}

export type PostCategory = 'dog' | 'cat' | 'trade' | 'experience' | 'qa';
export type PostStatus = 'pending' | 'approved' | 'rejected';
export type PostKind = 'post' | 'pet' | 'product' | 'poll';

export interface PollOption {
  _id: string;
  text: string;
  votes: string[];
}

export interface Post {
  _id: string;
  author: PostAuthor;
  content: string;
  kind?: PostKind;
  category: PostCategory;
  emoji: string;
  images: string[];
  video?: string;
  poll?: { options: PollOption[] };
  groupName: string;
  tags: string[];
  petLabel: string;
  price?: number;
  extraLikes: number;
  extraComments: number;
  extraShares: number;
  likes: string[];
  comments: Comment[];
  shares: number;
  status: PostStatus;
  createdAt: string;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface DashboardNotification {
  id: string;
  title: string;
  detail: string;
  to: string;
  count: number;
}

export type SocialKey = 'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'zalo' | 'discord';
export interface BankAccount {
  bankCode: string;
  bankName: string;
  accountNo: string;
  accountName: string;
}
export interface SiteSettings {
  social: Record<SocialKey, string>;
  bank: BankAccount;
  /** Empty when Google sign-in is not configured. */
  googleClientId: string;
}

export interface ContactMessage {
  _id: string;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  handled: boolean;
  createdAt: string;
}

export interface AdminStats {
  users: number;
  bookings: number;
  orders: number;
  products: number;
  pets: number;
  posts: number;
  pendingContacts: number;
  revenue: number;
  daily: { date: string; total: number; orders: number }[];
}

export interface Detection {
  label: string;
  labelVi: string;
  score: number;
  /** [x, y, width, height] as fractions of the image. */
  box: [number, number, number, number];
}

export interface Recognition {
  species: Species;
  speciesLabel: string;
  breed: string;
  confidence: number;
  traits: string[];
  careTips: string[];
  provider: string;
  detections?: Detection[];
  correctedFrom?: string;
}

export interface AdminDashboardOverview {
  role: 'admin' | 'staff';
  orders: { total: number; growth: number };
  revenue: { total: number; growth: number };
  customers: { total: number; growth: number };
  pets: { total: number; growth: number };
  bookings: { total: number; growth: number };
  todayBookings: number;
}

export interface CustomerDashboardOverview {
  role: 'user';
  bookings: number;
  orders: number;
  favorites: number;
  points: number;
}

export type DashboardOverview = AdminDashboardOverview | CustomerDashboardOverview;

export interface RevenuePoint {
  key: string;
  label: string;
  total: number;
  orders: number;
}

export interface RevenueChart {
  range: '7d' | '6m';
  data: RevenuePoint[];
}

export interface CategoryBreakdown {
  key: string;
  count: number;
  percent: number;
}

export interface ServiceDistribution {
  total: number;
  items: CategoryBreakdown[];
}

export interface ProductStats {
  total: number;
  categories: CategoryBreakdown[];
  lowStock: { _id: string; name: string; stock: number; emoji: string; image?: string }[];
}

export interface PetsSummary {
  total: number;
  growth: number;
  recent: { _id: string; name: string; emoji: string; image?: string }[];
}

export interface DashboardReports {
  orderStatus: Partial<Record<OrderStatus, number>>;
  bookingStatus: Partial<Record<BookingStatus, number>>;
  pendingContacts: number;
  lowStockCount: number;
}

export interface ActivityItem {
  type: 'order' | 'booking' | 'contact';
  message: string;
  createdAt: string;
}
