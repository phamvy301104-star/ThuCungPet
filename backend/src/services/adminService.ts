import { Contact } from '../models/Contact.js';
import { User } from '../models/User.js';
import { Booking } from '../models/Booking.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { PetListing } from '../models/PetListing.js';
import { Post } from '../models/Post.js';
import { HttpError } from '../utils/http.js';

export const createContact = (data: Record<string, unknown>) => Contact.create(data);
export const listContacts = () => Contact.find().sort({ createdAt: -1 }).limit(200);

export async function markContactHandled(id: string) {
  const c = await Contact.findByIdAndUpdate(id, { handled: true }, { new: true });
  if (!c) throw new HttpError(404, 'Không tìm thấy liên hệ');
  return c;
}

export const listUsers = () => User.find().sort({ createdAt: -1 }).limit(200);

export async function setUserRole(id: string, role: 'user' | 'admin' | 'staff') {
  const u = await User.findByIdAndUpdate(id, { role }, { new: true });
  if (!u) throw new HttpError(404, 'Không tìm thấy người dùng');
  return u;
}

export async function stats() {
  const since = new Date(Date.now() - 6 * 86_400_000);
  since.setHours(0, 0, 0, 0);
  const [users, bookings, orders, products, pets, posts, contacts, revenue, daily] = await Promise.all([
    User.countDocuments(),
    Booking.countDocuments(),
    Order.countDocuments(),
    Product.countDocuments(),
    PetListing.countDocuments(),
    Post.countDocuments(),
    Contact.countDocuments({ handled: false }),
    Order.aggregate([{ $match: { status: { $ne: 'cancelled' } } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.aggregate([
      { $match: { createdAt: { $gte: since }, status: { $ne: 'cancelled' } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, total: { $sum: '$total' }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);
  return {
    users,
    bookings,
    orders,
    products,
    pets,
    posts,
    pendingContacts: contacts,
    revenue: revenue[0]?.total ?? 0,
    daily: daily.map((d) => ({ date: d._id, total: d.total, orders: d.orders })),
  };
}
