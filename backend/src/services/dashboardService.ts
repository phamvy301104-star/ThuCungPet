import { Order } from '../models/Order.js';
import { Booking } from '../models/Booking.js';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { PetListing } from '../models/PetListing.js';
import { liveListing } from './petService.js';
import { Contact } from '../models/Contact.js';
import { Post } from '../models/Post.js';
import type { Role } from '../types/index.js';

type UserLite = { _id: unknown; name: string; avatar?: string; email?: string };
type ServiceLite = { _id: unknown; name: string; icon: string; category: string };
type PetLite = { _id: unknown; name: string; emoji: string; image?: string };

const notCancelled = { $ne: 'cancelled' } as const;
const isStaffOrAdmin = (role: Role) => role === 'admin' || role === 'staff';

function monthRange(monthsAgo: number) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const end = new Date(now.getFullYear(), now.getMonth() - monthsAgo + 1, 1);
  return { start, end };
}

function dayRange(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(0, 0, 0, 0);
  return { start: d, end: new Date(d.getTime() + 86_400_000) };
}

/** Percentage change vs. the previous period, rounded to 1 decimal place. */
function growth(current: number, previous: number) {
  if (previous <= 0) return current > 0 ? 100 : 0;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

async function sumRevenue(start: Date, end: Date) {
  const rows = await Order.aggregate<{ _id: null; total: number }>([
    { $match: { status: notCancelled, createdAt: { $gte: start, $lt: end } } },
    { $group: { _id: null, total: { $sum: '$total' } } },
  ]);
  return rows[0]?.total ?? 0;
}

export async function overview(role: Role, userId: string) {
  if (isStaffOrAdmin(role)) {
    const thisMonth = monthRange(0);
    const lastMonth = monthRange(1);
    const today = dayRange(0);

    const [
      ordersTotal, ordersThis, ordersLast, revenueTotal, revenueThis, revenueLast,
      customersTotal, customersThis, customersLast, petsTotal, petsThis, petsLast,
      bookingsTotal, bookingsThis, bookingsLast, todayBookings,
    ] = await Promise.all([
      Order.countDocuments({ status: notCancelled }),
      Order.countDocuments({ status: notCancelled, createdAt: { $gte: thisMonth.start, $lt: thisMonth.end } }),
      Order.countDocuments({ status: notCancelled, createdAt: { $gte: lastMonth.start, $lt: lastMonth.end } }),
      sumRevenue(new Date(0), today.end),
      sumRevenue(thisMonth.start, thisMonth.end),
      sumRevenue(lastMonth.start, lastMonth.end),
      User.countDocuments({ role: 'user' }),
      User.countDocuments({ role: 'user', createdAt: { $gte: thisMonth.start, $lt: thisMonth.end } }),
      User.countDocuments({ role: 'user', createdAt: { $gte: lastMonth.start, $lt: lastMonth.end } }),
      PetListing.countDocuments({ ...liveListing }),
      PetListing.countDocuments({ ...liveListing, createdAt: { $gte: thisMonth.start, $lt: thisMonth.end } }),
      PetListing.countDocuments({ ...liveListing, createdAt: { $gte: lastMonth.start, $lt: lastMonth.end } }),
      Booking.countDocuments({ status: { $ne: 'cancelled' } }),
      Booking.countDocuments({ status: { $ne: 'cancelled' }, createdAt: { $gte: thisMonth.start, $lt: thisMonth.end } }),
      Booking.countDocuments({ status: { $ne: 'cancelled' }, createdAt: { $gte: lastMonth.start, $lt: lastMonth.end } }),
      Booking.countDocuments({ date: { $gte: today.start, $lt: today.end }, status: { $ne: 'cancelled' } }),
    ]);

    return {
      role,
      orders: { total: ordersTotal, growth: growth(ordersThis, ordersLast) },
      revenue: { total: revenueTotal, growth: growth(revenueThis, revenueLast) },
      customers: { total: customersTotal, growth: growth(customersThis, customersLast) },
      pets: { total: petsTotal, growth: growth(petsThis, petsLast) },
      bookings: { total: bookingsTotal, growth: growth(bookingsThis, bookingsLast) },
      todayBookings,
    };
  }

  const [bookings, orders, user] = await Promise.all([
    Booking.countDocuments({ user: userId, status: { $ne: 'cancelled' } }),
    Order.countDocuments({ user: userId }),
    User.findById(userId).select('favorites points'),
  ]);
  return {
    role: 'user' as const,
    bookings,
    orders,
    favorites: user?.favorites.length ?? 0,
    points: user?.points ?? 0,
  };
}

export async function revenueChart(range: '7d' | '6m') {
  if (range === '7d') {
    const since = dayRange(-6).start;
    const rows = await Order.aggregate<{ _id: string; total: number; orders: number }>([
      { $match: { createdAt: { $gte: since }, status: notCancelled } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, total: { $sum: '$total' }, orders: { $sum: 1 } } },
    ]);
    const data = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const key = d.toISOString().slice(0, 10);
      const found = rows.find((r) => r._id === key);
      return { key, label: key.slice(5), total: found?.total ?? 0, orders: found?.orders ?? 0 };
    });
    return { range, data };
  }

  const months = 6;
  const start = monthRange(months - 1).start;
  const rows = await Order.aggregate<{ _id: string; total: number; orders: number }>([
    { $match: { createdAt: { $gte: start }, status: notCancelled } },
    { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, total: { $sum: '$total' }, orders: { $sum: 1 } } },
  ]);
  const data = Array.from({ length: months }, (_, i) => {
    const d = monthRange(months - 1 - i).start;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const found = rows.find((r) => r._id === key);
    return { key, label: `Thg ${d.getMonth() + 1}`, total: found?.total ?? 0, orders: found?.orders ?? 0 };
  });
  return { range, data };
}

export async function serviceDistribution() {
  const rows = await Booking.aggregate<{ _id: string; count: number }>([
    { $match: { status: { $ne: 'cancelled' } } },
    { $lookup: { from: 'services', localField: 'service', foreignField: '_id', as: 'svc' } },
    { $unwind: '$svc' },
    { $group: { _id: '$svc.category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
  const total = rows.reduce((s, r) => s + r.count, 0);
  const safeTotal = total || 1;
  return { total, items: rows.map((r) => ({ key: r._id, count: r.count, percent: Math.round((r.count / safeTotal) * 1000) / 10 })) };
}

export async function todaySchedule(role: Role, userId: string) {
  const { start, end } = dayRange(0);
  const filter: Record<string, unknown> = { date: { $gte: start, $lt: end }, status: { $ne: 'cancelled' } };
  if (!isStaffOrAdmin(role)) filter.user = userId;
  return Booking.find(filter)
    .populate<{ service: ServiceLite; user: UserLite }>([
      { path: 'service', select: 'name icon category' },
      { path: 'user', select: 'name avatar' },
    ])
    .sort({ timeSlot: 1 });
}

export async function recentOrders(role: Role, userId: string, limit = 5) {
  const filter = isStaffOrAdmin(role) ? {} : { user: userId };
  return Order.find(filter)
    .populate<{ user: UserLite }>('user', 'name avatar')
    .sort({ createdAt: -1 })
    .limit(limit);
}

export async function productStats() {
  const [byCategory, total, lowStock] = await Promise.all([
    Product.aggregate<{ _id: string; count: number }>([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Product.countDocuments(),
    Product.find({ stock: { $lt: 10 } }).sort({ stock: 1 }).limit(5).select('name stock emoji image'),
  ]);
  const totalCount = byCategory.reduce((s, c) => s + c.count, 0) || 1;
  return {
    total,
    categories: byCategory.map((c) => ({ key: c._id, count: c.count, percent: Math.round((c.count / totalCount) * 1000) / 10 })),
    lowStock,
  };
}

export async function petsSummary(role: Role, userId: string) {
  if (isStaffOrAdmin(role)) {
    const thisMonth = monthRange(0);
    const lastMonth = monthRange(1);
    const [total, thisM, lastM, recent] = await Promise.all([
      PetListing.countDocuments({ ...liveListing }),
      PetListing.countDocuments({ ...liveListing, createdAt: { $gte: thisMonth.start, $lt: thisMonth.end } }),
      PetListing.countDocuments({ ...liveListing, createdAt: { $gte: lastMonth.start, $lt: lastMonth.end } }),
      PetListing.find({ ...liveListing }).sort({ createdAt: -1 }).limit(4).select('name emoji image'),
    ]);
    return { total, growth: growth(thisM, lastM), recent };
  }
  const user = await User.findById(userId).populate<{ favorites: PetLite[] }>('favorites');
  const favorites = user?.favorites ?? [];
  return { total: favorites.length, growth: 0, recent: favorites.slice(0, 4) };
}

export async function reports() {
  const [orderStatus, bookingStatus, pendingContacts, lowStockCount] = await Promise.all([
    Order.aggregate<{ _id: string; count: number }>([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Booking.aggregate<{ _id: string; count: number }>([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Contact.countDocuments({ handled: false }),
    Product.countDocuments({ stock: { $lt: 10 } }),
  ]);
  return {
    orderStatus: Object.fromEntries(orderStatus.map((o) => [o._id, o.count])),
    bookingStatus: Object.fromEntries(bookingStatus.map((b) => [b._id, b.count])),
    pendingContacts,
    lowStockCount,
  };
}

export async function activity(limit = 10) {
  const [orders, bookings, contacts] = await Promise.all([
    Order.find().sort({ createdAt: -1 }).limit(limit).populate<{ user: UserLite }>('user', 'name'),
    Booking.find().sort({ createdAt: -1 }).limit(limit).populate<{ user: UserLite; service: ServiceLite }>([
      { path: 'user', select: 'name' },
      { path: 'service', select: 'name' },
    ]),
    Contact.find().sort({ createdAt: -1 }).limit(limit),
  ]);
  const items = [
    ...orders.map((o) => ({ type: 'order' as const, message: `${o.user?.name ?? 'Khách hàng'} vừa đặt đơn #${String(o._id).slice(-6).toUpperCase()}`, createdAt: o.get('createdAt') as Date })),
    ...bookings.map((b) => ({ type: 'booking' as const, message: `${b.user?.name ?? 'Khách hàng'} đặt lịch ${b.service?.name ?? 'dịch vụ'}`, createdAt: b.get('createdAt') as Date })),
    ...contacts.map((c) => ({ type: 'contact' as const, message: `${c.name} vừa gửi liên hệ: ${c.subject}`, createdAt: c.get('createdAt') as Date })),
  ];
  return items.sort((a, b) => +b.createdAt - +a.createdAt).slice(0, limit);
}

export interface Notification {
  id: string;
  title: string;
  detail: string;
  to: string;
  count: number;
}

/** Things that need the viewer's attention, scoped by role. Empty groups are omitted. */
export async function notifications(role: Role, userId: string): Promise<Notification[]> {
  const items: Notification[] = [];
  const add = (id: string, title: string, detail: string, to: string, count: number) => {
    if (count > 0) items.push({ id, title, detail, to, count });
  };

  if (role === 'user') {
    const [awaitingTransfer, pendingPets, rejectedPets, pendingPosts, rejectedPosts] = await Promise.all([
      Order.countDocuments({ user: userId, paymentMethod: 'bank', paymentStatus: 'unpaid', status: { $ne: 'cancelled' } }),
      PetListing.countDocuments({ seller: userId, approval: 'pending' }),
      PetListing.countDocuments({ seller: userId, approval: 'rejected' }),
      Post.countDocuments({ author: userId, status: 'pending' }),
      Post.countDocuments({ author: userId, status: 'rejected' }),
    ]);
    add('transfer', 'Đơn chờ chuyển khoản', 'Hoàn tất thanh toán để cửa hàng xử lý đơn', '/tong-quan', awaitingTransfer);
    add('my-pets-pending', 'Tin thú cưng đang chờ duyệt', 'Quản trị viên sẽ duyệt trước khi hiển thị công khai', '/thu-cung', pendingPets);
    add('my-pets-rejected', 'Tin thú cưng bị từ chối', 'Chỉnh sửa và đăng lại tin của bạn', '/thu-cung', rejectedPets);
    add('my-posts-pending', 'Bài cộng đồng đang chờ duyệt', 'Bài sẽ hiển thị sau khi được duyệt', '/cong-dong', pendingPosts);
    add('my-posts-rejected', 'Bài cộng đồng bị từ chối', 'Bài viết chưa phù hợp với quy định cộng đồng', '/cong-dong', rejectedPosts);
    return items;
  }

  const [newOrders, awaitingTransfer, pendingBookings, unhandledContacts] = await Promise.all([
    Order.countDocuments({ status: 'pending' }),
    Order.countDocuments({ paymentMethod: 'bank', paymentStatus: 'unpaid', status: { $ne: 'cancelled' } }),
    Booking.countDocuments({ status: 'pending' }),
    Contact.countDocuments({ handled: false }),
  ]);
  add('orders-new', 'Đơn hàng mới', 'Đơn đang chờ xử lý', '/tong-quan/don-hang', newOrders);
  add('orders-transfer', 'Đơn chờ nhận tiền chuyển khoản', 'Đối chiếu và xác nhận đã nhận tiền', '/tong-quan/don-hang', awaitingTransfer);
  add('bookings-pending', 'Lịch dịch vụ chờ xác nhận', 'Khách vừa đặt lịch', '/tong-quan/lich-dich-vu', pendingBookings);
  add('contacts', 'Liên hệ chưa xử lý', 'Khách đang chờ phản hồi', '/tong-quan/lien-he', unhandledContacts);

  if (role === 'admin') {
    const [pendingPosts, pendingPets] = await Promise.all([Post.countDocuments({ status: 'pending' }), PetListing.countDocuments({ approval: 'pending' })]);
    add('posts-pending', 'Bài cộng đồng chờ duyệt', 'Bài của nhân viên và khách hàng', '/tong-quan/duyet-bai', pendingPosts);
    add('pets-pending', 'Tin bán thú cưng chờ duyệt', 'Tin của nhân viên và khách hàng', '/tong-quan/duyet-bai', pendingPets);
  }
  return items;
}
