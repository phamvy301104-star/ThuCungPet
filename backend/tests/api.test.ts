// Whole API over HTTP against a throwaway database: MongoDB must be up. No AI service is called. `npm test`
Object.assign(process.env, { MONGODB_URI: 'mongodb://127.0.0.1:27017/dichvupet_test_api', AI_API_KEY: '', YOLO_MODEL_PATH: 'none', SEPAY_WEBHOOK_KEY: 'test-key', GOOGLE_CLIENT_ID: 'test' });
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import mongoose from 'mongoose';

const { app } = await import('../src/app.js');
const { connectDB } = await import('../src/config/db.js');
const { Product } = await import('../src/models/Product.js');
const { Service } = await import('../src/models/Service.js');
const { User } = await import('../src/models/User.js');

type Reply = { status: number; body: any };
type Account = { id: string; email: string; token: string };
let server: ReturnType<typeof app.listen>;
let admin: Account, staff: Account, customer: Account, other: Account;
let service: string;

const call = async (method: string, path: string, body?: unknown, token = '', headers = {}): Promise<Reply> => {
  const r = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/api${path}`, {
    method, body: body === undefined ? undefined : JSON.stringify(body),
    headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }), ...headers },
  });
  const text = await r.text();
  return { status: r.status, body: text ? JSON.parse(text) : null };
};
const account = async (name: string, role = 'user'): Promise<Account> => {
  const email = `${name}@test.vn`;
  const r = await call('POST', '/auth/register', { name, email, password: 'Test@123' });
  if (role === 'user') return { id: r.body.user.id, email, token: r.body.token };
  await User.updateOne({ email }, { role });
  const again = await call('POST', '/auth/login', { email, password: 'Test@123' });
  return { id: r.body.user.id, email, token: again.body.token };
};
const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
const booking = (o = {}) => ({ service, petType: 'dog', date: day(5), timeSlot: '09:00', ...o });
const product = async (stock = 10) => String((await Product.create({ name: 'Hạt', category: 'food', price: 100_000, stock }))._id);
const order = (id: string, quantity = 1, paymentMethod = 'cod') => ({ items: [{ product: id, quantity }], paymentMethod, shipping: { name: 'Khách', phone: '0900000000', address: '1 Đường Thử' } });
const points = async (a: Account) => (await User.findById(a.id))!.points;

before(async () => {
  await connectDB();
  assert.equal(mongoose.connection.name, 'dichvupet_test_api');
  await mongoose.connection.dropDatabase();
  server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  [admin, staff, customer, other] = [await account('admin', 'admin'), await account('staff', 'staff'), await account('customer'), await account('other')];
  service = String((await Service.create({ name: 'Tắm', slug: 'tam', category: 'bath', price: 150_000 }))._id);
});
after(async () => {
  server.close();
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('sign-up and sign-in reject bad input and never leak the password', async () => {
  const input = { name: 'New', email: 'new@test.vn', password: 'Test@123' };
  const created = await call('POST', '/auth/register', input);
  assert.equal(created.status, 201);
  assert.equal(JSON.stringify(created.body).includes('password'), false);
  assert.equal((await call('POST', '/auth/register', { ...input, email: 'NEW@test.vn' })).status, 409);
  assert.equal((await call('POST', '/auth/register', { ...input, email: 'n2@test.vn', password: '123' })).status, 400);
  assert.equal((await call('POST', '/auth/login', { email: input.email, password: 'wrong' })).status, 401);
  assert.equal((await call('POST', '/auth/google', { credential: 'x'.repeat(40) })).status, 401);
});

test('each role reaches only its own endpoints', async () => {
  const rows: [string, string, unknown, number[]][] = [
    // expected status for: anonymous, customer, staff, admin
    ['GET', '/auth/me', undefined, [401, 200, 200, 200]],
    ['GET', '/orders', undefined, [401, 403, 200, 200]],
    ['GET', '/bookings', undefined, [401, 403, 200, 200]],
    ['GET', '/admin/users', undefined, [401, 403, 200, 200]],
    ['GET', '/dashboard/revenue-chart', undefined, [401, 403, 200, 200]],
    ['GET', '/posts/moderation', undefined, [401, 403, 403, 200]],
    ['GET', '/pets/moderation', undefined, [401, 403, 403, 200]],
    ['POST', '/products', { name: 'Mới', category: 'food', price: 1 }, [401, 403, 403, 201]],
    ['PUT', '/settings/social', { social: {} }, [401, 403, 403, 200]],
    ['PATCH', `/admin/users/${other.id}/role`, { role: 'user' }, [401, 403, 403, 200]],
  ];
  for (const [method, path, body, expected] of rows) {
    const got = [];
    for (const t of ['', customer.token, staff.token, admin.token]) got.push((await call(method, path, body, t)).status);
    assert.deepEqual(got, expected, `${method} ${path}`);
  }
});

test('a demoted user loses access with the token they already hold', async () => {
  const u = await account('temp', 'staff');
  assert.equal((await call('GET', '/orders', undefined, u.token)).status, 200);
  assert.equal((await call('PATCH', `/admin/users/${u.id}/role`, { role: 'user' }, admin.token)).status, 200);
  assert.equal((await call('GET', '/orders', undefined, u.token)).status, 403);
  await User.deleteOne({ _id: u.id });
  assert.equal((await call('GET', '/auth/me', undefined, u.token)).status, 401);
});

test('unknown roles are refused', async () => {
  assert.equal((await call('PATCH', `/admin/users/${other.id}/role`, { role: 'superman' }, admin.token)).status, 400);
  assert.equal((await User.findById(other.id))!.role, 'user');
});

test('booking: past days, past hours and full slots are refused', async () => {
  const vnToday = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
  assert.equal((await call('POST', '/bookings', booking({ date: day(-3) }), customer.token)).status, 400);
  const { createBooking } = await import('../src/services/bookingService.js');
  await assert.rejects(createBooking(customer.id, { ...booking(), petType: 'dog', date: vnToday, timeSlot: '00:00' }), /đã qua/);
  assert.equal((await call('POST', '/bookings', booking(), customer.token)).status, 201);
  assert.equal((await call('POST', '/bookings', booking(), other.token)).status, 201);
  assert.equal((await call('POST', '/bookings', booking(), customer.token)).status, 409);
});

test('booking: cancelling takes the points back once', async () => {
  const start = await points(customer);
  const b = await call('POST', '/bookings', booking({ date: day(6) }), customer.token);
  assert.equal(await points(customer), start + 10);
  assert.equal((await call('PATCH', `/bookings/${b.body._id}/cancel`, undefined, other.token)).status, 403);
  await Promise.all(Array.from({ length: 5 }, () => call('PATCH', `/bookings/${b.body._id}/cancel`, undefined, customer.token)));
  assert.equal(await points(customer), start);
  assert.equal((await call('PATCH', `/bookings/${b.body._id}/status`, { status: 'confirmed' }, staff.token)).status, 200);
  assert.equal(await points(customer), start + 10);
});

test('order: totals come from the server and stock goes down', async () => {
  const p = await product(5);
  const o = await call('POST', '/orders', { ...order(p, 2), total: 1 }, other.token);
  assert.deepEqual([o.status, o.body.subtotal, o.body.total, o.body.paymentStatus], [201, 200_000, 200_000, 'unpaid']);
  assert.equal((await Product.findById(p))!.stock, 3);
  assert.equal((await call('POST', '/orders', order(p, 4), other.token)).status, 400);
  assert.equal((await call('GET', `/orders/${o.body._id}`, undefined, customer.token)).status, 404);
});

test('order: 100 points give 5% off', async () => {
  const u = await account('loyal');
  const p = await product();
  await User.updateOne({ _id: u.id }, { points: 99 });
  assert.equal((await call('POST', '/orders', order(p), u.token)).body.discount, 0);
  assert.equal((await call('POST', '/orders', order(p), u.token)).body.discount, 5_000);
});

test('order: status only moves forward', async () => {
  const o = await call('POST', '/orders', order(await product()), customer.token);
  const set = async (status: string) => (await call('PATCH', `/orders/${o.body._id}/status`, { status }, staff.token)).status;
  assert.deepEqual([await set('processing'), await set('delivered'), await set('delivered'), await set('pending')], [200, 200, 200, 409]);
});

test('bank webhook: needs the key, the code and the full amount', async () => {
  const o = await call('POST', '/orders', order(await product(), 1, 'bank'), customer.token);
  const pay = (transferAmount: number, key = 'test-key') => call('POST', '/payments/sepay-webhook', { transferType: 'in', transferAmount, content: `CK ${o.body.paymentRef}` }, '', { authorization: `Apikey ${key}` });
  const paid = async () => (await call('GET', `/orders/${o.body._id}`, undefined, customer.token)).body.paymentStatus;
  assert.equal((await pay(o.body.total, 'wrong')).status, 401);
  assert.equal((await pay(o.body.total - 1)).body.reason, 'amount-too-low');
  assert.equal(await paid(), 'unpaid');
  assert.equal((await pay(o.body.total)).body.matched, true);
  assert.equal(await paid(), 'paid');
});

test('posts stay hidden and closed to reactions until approved', async () => {
  const p = await call('POST', '/posts', { content: 'Bài thử' }, customer.token);
  const listed = async () => (await call('GET', '/posts')).body.items.some((x: { _id: string }) => x._id === p.body._id);
  const react = async () => [
    (await call('POST', `/posts/${p.body._id}/comments`, { content: 'hi' }, other.token)).status,
    (await call('POST', `/posts/${p.body._id}/like`, undefined, other.token)).status,
    (await call('POST', `/posts/${p.body._id}/share`)).status,
  ];
  assert.deepEqual([p.body.status, await listed(), await react()], ['pending', false, [400, 400, 400]]);
  await call('PATCH', `/posts/${p.body._id}/status`, { status: 'approved' }, admin.token);
  assert.deepEqual([await listed(), await react()], [true, [201, 200, 200]]);
  assert.equal((await call('DELETE', `/posts/${p.body._id}`, undefined, other.token)).status, 403);
});

test('pet listings: only an admin can approve or give badges', async () => {
  const input = { name: 'Bé', species: 'dog', price: 1_000_000, verified: true, featured: true };
  const mine = await call('POST', '/pets', input, customer.token);
  assert.deepEqual([mine.body.approval, mine.body.verified, mine.body.featured], ['pending', false, false]);
  assert.equal((await call('GET', `/pets/${mine.body._id}`)).status, 404);
  assert.equal((await call('GET', `/pets/${mine.body._id}`, undefined, customer.token)).status, 200);
  const shop = await call('POST', '/pets', input, admin.token);
  assert.deepEqual([shop.body.approval, shop.body.verified, shop.body.featured], ['approved', true, true]);
});

test('without an AI key the assistant still quotes prices from the database', async () => {
  const r = await call('POST', '/ai/chat', { message: 'Bảng giá dịch vụ' });
  assert.equal(r.status, 200);
  assert.match(r.body.reply, /Tắm: từ 150\.000đ/);
});

test('catalogue: search is literal, filters combine and prices sort', async () => {
  await Product.insertMany([['Cát Sạch', 'grooming', 90_000, 'Zeo'], ['Cát (Gỗ)', 'grooming', 50_000, 'Zeo'], ['Bóng', 'toys', 20_000, 'Zeo']].map(([name, category, price, brand]) => ({ name, category, price, brand })));
  const names = async (q: string) => (await call('GET', `/products?brand=Zeo&${q}`)).body.items.map((p: { name: string }) => p.name);
  assert.deepEqual(await names(`q=${encodeURIComponent('cát')}&sort=priceAsc`), ['Cát (Gỗ)', 'Cát Sạch']);
  assert.deepEqual(await names(`q=${encodeURIComponent('(gỗ)')}`), ['Cát (Gỗ)']);
  assert.deepEqual(await names('maxPrice=50000&sort=priceDesc'), ['Cát (Gỗ)', 'Bóng']);
});

test('profile: people edit their contact details, not their role or points', async () => {
  const u = await account('profile');
  const r = await call('PATCH', '/auth/me', { phone: '0911111111', role: 'admin', points: 9999 }, u.token);
  assert.deepEqual([r.status, r.body.phone, r.body.role], [200, '0911111111', 'user']);
  assert.equal(await points(u), 0);
});

test('poll: one vote per person, which can be moved or withdrawn', async () => {
  const p = await call('POST', '/posts', { content: 'Bình chọn', pollOptions: ['A', 'B'] }, admin.token);
  const vote = async (option: number) => {
    const r = await call('POST', `/posts/${p.body._id}/vote`, { option }, customer.token);
    return r.body.poll.options.map((o: { votes: string[] }) => o.votes.length);
  };
  assert.deepEqual([await vote(0), await vote(1), await vote(1)], [[1, 0], [0, 1], [0, 0]]);
});

test('contact: anyone can write, staff read and close the request', async () => {
  const c = { name: 'Khách', phone: '0900000000', subject: 'Hỏi giá', message: 'Tắm cho mèo giá bao nhiêu?' };
  assert.equal((await call('POST', '/contact', c)).status, 201);
  assert.equal((await call('POST', '/contact', { ...c, message: 'x' })).status, 400);
  const [mine] = (await call('GET', '/contact', undefined, staff.token)).body;
  assert.deepEqual([mine.message, mine.handled], [c.message, false]);
  assert.equal((await call('PATCH', `/contact/${mine._id}/handled`, undefined, staff.token)).body.handled, true);
});

test('dashboard: totals follow the orders and leave out cancelled ones', async () => {
  const totals = async () => {
    const { orders, revenue } = (await call('GET', '/dashboard/overview', undefined, admin.token)).body;
    return [orders.total, revenue.total];
  };
  const [n, money] = await totals();
  const o = await call('POST', '/orders', order(await product(), 3), staff.token);
  assert.deepEqual(await totals(), [n + 1, money + 300_000]);
  await call('PATCH', `/orders/${o.body._id}/status`, { status: 'cancelled' }, staff.token);
  assert.deepEqual(await totals(), [n, money]);
});

test('shop settings: a valid bank account reaches the checkout page', async () => {
  const bank = { bankCode: 'VCB', bankName: 'Vietcombank', accountNo: '0123456789', accountName: 'DICHVUPET' };
  assert.equal((await call('PUT', '/settings/bank', { bank: { ...bank, accountNo: '12ab' } }, admin.token)).status, 400);
  assert.equal((await call('PUT', '/settings/bank', { bank }, admin.token)).status, 200);
  assert.deepEqual((await call('GET', '/settings')).body.bank, bank);
});
