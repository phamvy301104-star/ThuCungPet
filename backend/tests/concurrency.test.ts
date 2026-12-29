// Runs against a throwaway database: MongoDB must be up. `npm test`
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/dichvupet_test';
import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';

const { connectDB } = await import('../src/config/db.js');
const { Booking } = await import('../src/models/Booking.js');
const { Order } = await import('../src/models/Order.js');
const { Product } = await import('../src/models/Product.js');
const { Service } = await import('../src/models/Service.js');
const { User } = await import('../src/models/User.js');
const orders = await import('../src/services/orderService.js');
const bookings = await import('../src/services/bookingService.js');

const shipping = { name: 'Test', phone: '0900000000', address: '1 Test Street' };
const times = <T>(n: number, fn: (i: number) => Promise<T>) => Promise.allSettled(Array.from({ length: n }, (_, i) => fn(i)));
const won = (r: PromiseSettledResult<unknown>[]) => r.filter((x) => x.status === 'fulfilled').length;
const stockOf = async (id: unknown) => (await Product.findById(id))!.stock;
const product = (stock: number, name = 'P') => Product.create({ name, category: 'food', price: 100_000, stock });
const buy = (user: string, lines: { product: string; quantity: number }[]) => orders.createOrder(user, { items: lines, paymentMethod: 'cod', shipping });

let user: string;
let service: string;
const slot = () => ({ service, petType: 'dog' as const, date: new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 10), timeSlot: '09:00' });

before(async () => {
  await connectDB();
  assert.equal(mongoose.connection.name, 'dichvupet_test');
  await mongoose.connection.dropDatabase();
  await Promise.all([Booking.init(), User.init(), Service.init()]);
});
beforeEach(async () => {
  await Promise.all([Booking, Order, Product, Service, User].map((m) => (m as typeof User).deleteMany({})));
  user = String((await User.create({ name: 'U', email: 'u@test.vn', password: 'x' }))._id);
  service = String((await Service.create({ name: 'S', slug: 's', category: 'bath', price: 1 }))._id);
});
after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('simultaneous orders never oversell', async () => {
  const p = await product(5);
  assert.equal(won(await times(30, () => buy(user, [{ product: String(p._id), quantity: 1 }]))), 5);
  assert.equal(await stockOf(p._id), 0);
  assert.equal(await Order.countDocuments(), 5);
});

test('a multi-item order that fails gives back what it took', async () => {
  const [a, b] = [await product(10, 'A'), await product(1, 'B')];
  await assert.rejects(buy(user, [{ product: String(a._id), quantity: 3 }, { product: String(b._id), quantity: 2 }]), /chỉ còn 1/);
  assert.deepEqual([await stockOf(a._id), await stockOf(b._id)], [10, 1]);
});

test('cancelling returns stock and points exactly once, and is final', async () => {
  const p = await product(10);
  const o = await buy(user, [{ product: String(p._id), quantity: 4 }]);
  assert.equal((await User.findById(user))!.points, 40);
  await times(10, () => orders.setOrderStatus(String(o._id), 'cancelled'));
  assert.equal(await stockOf(p._id), 10);
  assert.equal((await User.findById(user))!.points, 0);
  await assert.rejects(orders.setOrderStatus(String(o._id), 'processing'), { status: 409 });
});

test('a slot never takes more than two simultaneous bookings', async () => {
  assert.equal(won(await times(20, () => bookings.createBooking(user, slot()))), 2);
  assert.equal(await Booking.countDocuments(), 2);
});

test('cancelling frees a place; reopening needs one', async () => {
  const a = await bookings.createBooking(user, slot());
  await bookings.createBooking(user, slot());
  await bookings.cancelBooking(String(a._id), user, false);
  const c = await bookings.createBooking(user, slot());
  await assert.rejects(bookings.setBookingStatus(String(a._id), 'confirmed'), { status: 409 });
  await bookings.setBookingStatus(String(c._id), 'cancelled');
  await bookings.setBookingStatus(String(a._id), 'confirmed');
  assert.equal(await Booking.countDocuments({ status: { $ne: 'cancelled' } }), 2);
});

test('bookings stored before seats existed still count', async () => {
  const d = new Date(slot().date);
  d.setHours(0, 0, 0, 0);
  await Booking.create({ user, service, petType: 'dog', date: d, timeSlot: '09:00' });
  assert.equal(won(await times(5, () => bookings.createBooking(user, slot()))), 1);
});
