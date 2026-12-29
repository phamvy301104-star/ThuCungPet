// Pure logic, no database. `npm test`
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ZodError } from 'zod';

const { escapeRegex, HttpError, pagedResult, parsePaging } = await import('../src/utils/http.js');
const { authorize } = await import('../src/middlewares/auth.js');
const { errorHandler } = await import('../src/middlewares/error.js');
const { payment, transferCode } = await import('../src/integrations/payment/index.js');
const { saveDataUrl } = await import('../src/services/uploadService.js');
const v = await import('../src/validators/schemas.js');

const accepts = (s: { safeParse: (x: unknown) => { success: boolean } }, x: unknown) => s.safeParse(x).success;

test('paging falls back to defaults and stays within bounds', () => {
  assert.deepEqual(parsePaging({}), { page: 1, limit: 12, skip: 0 });
  assert.deepEqual(parsePaging({ page: '3', limit: '10' }), { page: 3, limit: 10, skip: 20 });
  assert.deepEqual(parsePaging({ page: '-2', limit: '9999' }), { page: 1, limit: 60, skip: 0 });
  assert.deepEqual(parsePaging({ page: 'abc', limit: '0' }), { page: 1, limit: 12, skip: 0 });
});

test('page count rounds up and is never zero', () => {
  const p = { page: 1, limit: 10, skip: 0 };
  assert.deepEqual([0, 10, 11].map((n) => pagedResult([], n, p).pages), [1, 1, 2]);
});

test('search text is matched literally', () => {
  const rx = new RegExp(escapeRegex('a.*(b)'));
  assert.equal(rx.test('a.*(b)'), true);
  assert.equal(rx.test('axxb'), false);
});

test('only the listed roles pass', () => {
  const run = (role?: string) => {
    let passed = false;
    authorize('admin', 'staff')({ auth: role && { id: '1', role } } as never, {} as never, () => { passed = true; });
    return passed;
  };
  assert.equal(run('admin'), true);
  assert.equal(run('staff'), true);
  assert.throws(() => run('user'), { status: 403 });
  assert.throws(() => run(), { status: 403 });
});

test('errors map to the right HTTP status', () => {
  const status = (err: unknown) => {
    let code = 0;
    const res = { status(c: number) { code = c; return res; }, json() { return res; } };
    errorHandler(err, {} as never, res as never, () => {});
    return code;
  };
  assert.equal(status(new HttpError(409, 'x')), 409);
  assert.equal(status(new ZodError([])), 400);
  assert.equal(status({ name: 'CastError' }), 400);
  assert.equal(status({ code: 11000 }), 409);
});

test('only card and wallet payments count as paid at once', async () => {
  const charge = async (method: 'cod' | 'bank' | 'card' | 'momo') => (await payment.charge({ orderId: 'abcdef0012345678', amount: 1, method })).status;
  assert.deepEqual([await charge('cod'), await charge('bank'), await charge('card'), await charge('momo')], ['unpaid', 'unpaid', 'paid', 'paid']);
});

test('the transfer code is one the bank webhook can recognise', () => {
  assert.equal(transferCode('6b33923af8c634fb00d38874'), 'PC00D38874');
  assert.match(transferCode('6b33923af8c634fb00d38874'), /^PC[0-9A-F]{8}$/);
});

test('uploads reject wrong types, broken data and oversized images', async () => {
  await assert.rejects(saveDataUrl('data:text/html;base64,aGk='), { status: 400 });
  await assert.rejects(saveDataUrl('data:image/svg+xml;base64,aGk='), { status: 400 });
  await assert.rejects(saveDataUrl('not a data url'), { status: 400 });
  await assert.rejects(saveDataUrl(`data:image/png;base64,${Buffer.alloc(6 * 1024 * 1024 + 1).toString('base64')}`), { status: 413 });
});

test('bookings accept only the time slots the shop offers', () => {
  const at = (timeSlot: string) => accepts(v.bookingSchema, { service: 'x', petType: 'dog', date: '2027-01-05', timeSlot });
  assert.deepEqual(['09:00', '16:30', '99:99', '03:00', '9:00'].map(at), [true, true, false, false, false]);
});

test('orders need items, whole quantities and a delivery address', () => {
  const shipping = { name: 'Vi', phone: '0900000000', address: '1 Street' };
  const line = (quantity: number) => ({ items: [{ product: 'x', quantity }], shipping });
  assert.equal(accepts(v.orderSchema, line(1)), true);
  assert.deepEqual([0, -1, 1.5, 100].map((q) => accepts(v.orderSchema, line(q))), [false, false, false, false]);
  assert.equal(accepts(v.orderSchema, { items: [], shipping }), false);
  assert.equal(accepts(v.orderSchema, { ...line(1), shipping: { ...shipping, address: '' } }), false);
});

test('social links reject script and data URLs', () => {
  const link = (facebook: string) => accepts(v.socialSettingsSchema, { social: { facebook } });
  assert.deepEqual(['', 'https://facebook.com/x', 'javascript:alert(1)', 'data:text/html,x'].map(link), [true, true, false, false]);
});
