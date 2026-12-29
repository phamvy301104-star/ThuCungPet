import type { Types } from 'mongoose';
import { Service } from '../models/Service.js';
import { Booking, BOOKING_STATUSES, SLOT_CAPACITY } from '../models/Booking.js';
import { User } from '../models/User.js';
import { HttpError } from '../utils/http.js';

export function listServices(filter: { category?: string; pet?: string; all?: boolean }) {
  const q: Record<string, unknown> = {};
  if (!filter.all) q.active = true;
  if (filter.category) q.category = filter.category;
  if (filter.pet) q.petTypes = filter.pet;
  return Service.find(q).sort({ order: 1, price: 1 });
}

export async function getService(id: string) {
  const s = await Service.findById(id);
  if (!s) throw new HttpError(404, 'Không tìm thấy dịch vụ');
  return s;
}

export const createService = (data: Record<string, unknown>) => Service.create(data);

export async function updateService(id: string, data: Record<string, unknown>) {
  const s = await Service.findByIdAndUpdate(id, data, { new: true });
  if (!s) throw new HttpError(404, 'Không tìm thấy dịch vụ');
  return s;
}

export async function deleteService(id: string) {
  const s = await Service.findByIdAndDelete(id);
  if (!s) throw new HttpError(404, 'Không tìm thấy dịch vụ');
}

const isDuplicateKey = (e: unknown) => (e as { code?: number })?.code === 11000;

/** Runs `write` with the first free place in the slot; the unique index rejects a place someone else just took. */
async function takeSeat<T>(slot: { service: Types.ObjectId; date: Date; timeSlot: string }, write: (seat: number) => Promise<T>): Promise<T> {
  const dayEnd = new Date(slot.date.getTime() + 86_400_000);
  const unseated = await Booking.countDocuments({
    service: slot.service,
    date: { $gte: slot.date, $lt: dayEnd },
    timeSlot: slot.timeSlot,
    status: { $ne: 'cancelled' },
    seat: { $exists: false },
  });
  for (let seat = 1; seat <= SLOT_CAPACITY - unseated; seat++) {
    try {
      return await write(seat);
    } catch (e) {
      if (!isDuplicateKey(e)) throw e;
    }
  }
  throw new HttpError(409, 'Khung giờ này đã kín, vui lòng chọn giờ khác');
}

export async function createBooking(userId: string, data: { service: string; petType: 'dog' | 'cat' | 'other'; petName?: string; date: string; timeSlot: string; note?: string }) {
  const service = await getService(data.service);
  if (!service.active) throw new HttpError(400, 'Dịch vụ tạm ngưng');
  const date = new Date(data.date);
  if (Number.isNaN(date.getTime())) throw new HttpError(400, 'Ngày không hợp lệ');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (date < today) throw new HttpError(400, 'Không thể đặt lịch trong quá khứ');

  const dayStart = new Date(date);
  dayStart.setHours(0, 0, 0, 0);

  const booking = await takeSeat({ service: service._id, date: dayStart, timeSlot: data.timeSlot }, (seat) =>
    Booking.create({ ...data, user: userId, date: dayStart, seat }),
  );
  await User.findByIdAndUpdate(userId, { $inc: { points: 10 } });
  return booking.populate('service');
}

export const myBookings = (userId: string) => Booking.find({ user: userId }).populate('service').sort({ date: -1, timeSlot: -1 });

export function allBookings(status?: string) {
  const filter: Record<string, unknown> = status ? { status } : {};
  return Booking.find(filter).populate('service').populate('user', 'name email phone').sort({ createdAt: -1 }).limit(200);
}

export async function cancelBooking(id: string, userId: string, isAdmin: boolean) {
  const b = await Booking.findById(id);
  if (!b) throw new HttpError(404, 'Không tìm thấy lịch hẹn');
  if (!isAdmin && String(b.user) !== userId) throw new HttpError(403, 'Bạn không có quyền');
  if (b.status === 'completed') throw new HttpError(400, 'Lịch đã hoàn thành');
  b.status = 'cancelled';
  b.seat = undefined;
  await b.save();
  return b;
}

export async function setBookingStatus(id: string, status: (typeof BOOKING_STATUSES)[number]): Promise<unknown> {
  const b =
    status === 'cancelled'
      ? await Booking.findByIdAndUpdate(id, { $set: { status }, $unset: { seat: 1 } }, { new: true }).populate('service')
      : await Booking.findOneAndUpdate({ _id: id, status: { $ne: 'cancelled' } }, { $set: { status } }, { new: true }).populate('service');
  if (b) return b;

  // Reopening a cancelled booking needs a free place again.
  const cancelled = await Booking.findById(id);
  if (!cancelled) throw new HttpError(404, 'Không tìm thấy lịch hẹn');
  const reopened = await takeSeat({ service: cancelled.service, date: cancelled.date, timeSlot: cancelled.timeSlot }, (seat) =>
    Booking.findOneAndUpdate({ _id: id, status: 'cancelled' }, { $set: { status, seat } }, { new: true }).populate('service'),
  );
  return reopened ?? setBookingStatus(id, status);
}
