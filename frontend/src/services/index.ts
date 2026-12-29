import { api } from './api';
import type {
  ActivityItem, AdminStats, ApprovalStatus, AuthResponse, BankAccount, Booking, DashboardNotification, BookingStatus, ContactMessage, DashboardOverview, DashboardReports,
  Order, OrderStatus, Paged, PaymentMethod, PetListing, PetsSummary, PetType, PollOption, Post, PostCategory, PostKind, PostStatus, Product,
  ProductStats, Recognition, RevenueChart, Role, Service, ServiceDistribution, SiteSettings, SocialKey, User, Comment,
} from '@/types';

const get = <T>(url: string, params?: object) => api.get<T>(url, { params }).then((r) => r.data);
const post = <T>(url: string, body?: unknown) => api.post<T>(url, body).then((r) => r.data);
const patch = <T>(url: string, body?: unknown) => api.patch<T>(url, body).then((r) => r.data);
const put = <T>(url: string, body?: unknown) => api.put<T>(url, body).then((r) => r.data);

export const authApi = {
  login: (body: { email: string; password: string }) => post<AuthResponse>('/auth/login', body),
  register: (body: { name: string; email: string; password: string; phone?: string }) => post<AuthResponse>('/auth/register', body),
  google: (body: { credential: string; password?: string }) => post<AuthResponse>('/auth/google', body),
  me: () => get<User>('/auth/me'),
  update: (body: Partial<Pick<User, 'name' | 'phone' | 'address' | 'avatar'>>) => patch<User>('/auth/me', body),
};

export const servicesApi = {
  list: (params?: { category?: string; pet?: string; all?: boolean }) => get<Service[]>('/services', params),
  get: (id: string) => get<Service>(`/services/${id}`),
  create: (body: Partial<Service>) => post<Service>('/services', body),
  update: (id: string, body: Partial<Service>) => put<Service>(`/services/${id}`, body),
  remove: (id: string) => api.delete(`/services/${id}`),
  toggle: (id: string, active: boolean) => api.put<Service>(`/services/${id}`, { active }).then((r) => r.data),
};

export const bookingsApi = {
  create: (body: { service: string; petType: PetType; petName?: string; date: string; timeSlot: string; note?: string }) => post<Booking>('/bookings', body),
  mine: () => get<Booking[]>('/bookings/mine'),
  all: (status?: string) => get<Booking[]>('/bookings', { status }),
  cancel: (id: string) => patch<Booking>(`/bookings/${id}/cancel`),
  setStatus: (id: string, status: BookingStatus) => patch<Booking>(`/bookings/${id}/status`, { status }),
};

export type PetQuery = { q?: string; species?: string; breed?: string; gender?: string; sellerType?: string; location?: string; maxAge?: number; minPrice?: number; maxPrice?: number; sort?: string; page?: number; limit?: number; featured?: boolean };

export const petsApi = {
  list: (params: PetQuery) =>
    get<Paged<PetListing> & { speciesCounts: Record<string, number>; stats: { total: number; likes: number; species: Record<string, number> } }>('/pets', params),
  get: (id: string) => get<PetListing>(`/pets/${id}`),
  mine: () => get<PetListing[]>('/pets/mine'),
  moderationList: (approval?: ApprovalStatus | 'all') => get<PetListing[]>('/pets/moderation', { approval }),
  setApproval: (id: string, approval: ApprovalStatus) => patch<PetListing>(`/pets/${id}/approval`, { approval }),
  create: (body: Partial<PetListing>) => post<PetListing>('/pets', body),
  update: (id: string, body: Partial<PetListing>) => put<PetListing>(`/pets/${id}`, body),
  favorite: (id: string) => post<{ favorited: boolean }>(`/pets/${id}/favorite`),
  favorites: () => get<PetListing[]>('/pets/favorites'),
  remove: (id: string) => api.delete(`/pets/${id}`),
};

export type ProductQuery = { q?: string; category?: string; pet?: string; brand?: string; minPrice?: number; maxPrice?: number; sort?: string; page?: number; limit?: number; featured?: boolean; sale?: boolean };

export const productsApi = {
  list: (params: ProductQuery) => get<Paged<Product>>('/products', params),
  get: (id: string) => get<Product>(`/products/${id}`),
  facets: () => get<{ total: number; categories: { key: string; count: number }[]; brands: { name: string; count: number }[] }>('/products/facets'),
  create: (body: Partial<Product>) => post<Product>('/products', body),
  update: (id: string, body: Partial<Product>) => put<Product>(`/products/${id}`, body),
  remove: (id: string) => api.delete(`/products/${id}`),
};

export const ordersApi = {
  create: (body: { items: { product: string; quantity: number }[]; paymentMethod: PaymentMethod; shipping: { name: string; phone: string; address: string } }) => post<Order>('/orders', body),
  mine: () => get<Order[]>('/orders/mine'),
  get: (id: string) => get<Order>(`/orders/${id}`),
  markPaid: (id: string) => patch<Order>(`/orders/${id}/paid`),
  all: () => get<Order[]>('/orders'),
  setStatus: (id: string, status: OrderStatus) => patch<Order>(`/orders/${id}/status`, { status }),
};

export const postsApi = {
  list: (params: { category?: string; page?: number; limit?: number }) => get<Paged<Post>>('/posts', params),
  create: (body: { content: string; kind?: PostKind; category?: PostCategory; emoji?: string; price?: number; petLabel?: string; tags?: string[]; images?: string[]; video?: string; pollOptions?: string[] }) => post<Post>('/posts', body),
  vote: (id: string, option: number) => post<{ poll: { options: PollOption[] } }>(`/posts/${id}/vote`, { option }),
  like: (id: string) => post<{ liked: boolean; likes: number }>(`/posts/${id}/like`),
  comment: (id: string, content: string) => post<Comment>(`/posts/${id}/comments`, { content }),
  share: (id: string) => post<{ shares: number }>(`/posts/${id}/share`),
  moderationList: (status?: PostStatus | 'all') => get<Post[]>('/posts/moderation', { status }),
  setStatus: (id: string, status: PostStatus) => patch<Post>(`/posts/${id}/status`, { status }),
};

export const contactApi = {
  send: (body: { name: string; phone: string; email?: string; subject: string; message: string }) => post<{ message: string }>('/contact', body),
  list: () => get<ContactMessage[]>('/contact'),
  handle: (id: string) => patch<ContactMessage>(`/contact/${id}/handled`),
};

export const settingsApi = {
  get: () => get<SiteSettings>('/settings'),
  updateSocial: (social: Partial<Record<SocialKey, string>>) => put<SiteSettings>('/settings/social', { social }),
  updateBank: (bank: BankAccount) => put<SiteSettings>('/settings/bank', { bank }),
};

export const uploadApi = {
  /** Uploads a base64 data URL (image or short video) and resolves to its public path. */
  file: (file: string) => post<{ url: string; kind: 'image' | 'video'; size: number }>('/uploads', { file }),
};

export const aiApi = {
  chat: (message: string, history: { role: 'user' | 'assistant'; content: string }[]) =>
    post<{ reply: string; suggestions: string[] }>('/ai/chat', { message, history }),
  // Vision models can be slow under load, and the server retries them, so wait longer than the default timeout.
  recognize: (body: { fileName?: string; image?: string }) => api.post<Recognition>('/ai/recognize', body, { timeout: 90_000 }).then((r) => r.data),
};

export const adminApi = {
  stats: () => get<AdminStats>('/admin/stats'),
  users: () => get<(User & { _id: string; createdAt: string })[]>('/admin/users'),
  setRole: (id: string, role: Role) => patch<User>(`/admin/users/${id}/role`, { role }),
};

export const dashboardApi = {
  overview: () => get<DashboardOverview>('/dashboard/overview'),
  revenueChart: (range: '7d' | '6m' = '6m') => get<RevenueChart>('/dashboard/revenue-chart', { range }),
  serviceDistribution: () => get<ServiceDistribution>('/dashboard/service-distribution'),
  todaySchedule: () => get<Booking[]>('/dashboard/today-schedule'),
  recentOrders: (limit = 5) => get<Order[]>('/dashboard/recent-orders', { limit }),
  productStats: () => get<ProductStats>('/dashboard/product-stats'),
  petsSummary: () => get<PetsSummary>('/dashboard/pets-summary'),
  reports: () => get<DashboardReports>('/dashboard/reports'),
  activity: () => get<ActivityItem[]>('/dashboard/activity'),
  notifications: () => get<DashboardNotification[]>('/dashboard/notifications'),
};
