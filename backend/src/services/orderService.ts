import { Order, ORDER_STATUSES } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { payment, type PaymentMethod } from '../integrations/payment/index.js';
import { HttpError } from '../utils/http.js';

type OrderLine = { product: unknown; name: string; quantity: number };

const releaseStock = (lines: { product?: unknown; quantity?: number | null }[]) =>
  Promise.all(lines.map((l) => Product.updateOne({ _id: l.product }, { $inc: { stock: l.quantity ?? 0 } })));

/**
 * Takes stock with one conditional update per product, so two simultaneous orders can never both get the last item.
 * If a later line runs out, the lines already taken are given back (standalone MongoDB has no multi-document transactions).
 */
async function reserveStock(lines: OrderLine[]) {
  const taken: OrderLine[] = [];
  try {
    for (const l of lines) {
      const ok = await Product.findOneAndUpdate({ _id: l.product, stock: { $gte: l.quantity } }, { $inc: { stock: -l.quantity } });
      if (!ok) {
        const left = await Product.findById(l.product).select('stock');
        throw new HttpError(400, `"${l.name}" chỉ còn ${left?.stock ?? 0} sản phẩm`);
      }
      taken.push(l);
    }
  } catch (e) {
    await releaseStock(taken);
    throw e;
  }
}

const earnedPoints = (subtotal: number) => Math.floor(subtotal / 10_000);

export async function createOrder(
  userId: string,
  input: { items: { product: string; quantity: number }[]; paymentMethod: PaymentMethod; shipping: { name: string; phone: string; address: string } },
) {
  const ids = input.items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: ids } });
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const items = input.items.map((i) => {
    const p = byId.get(i.product);
    if (!p) throw new HttpError(400, 'Có sản phẩm không còn tồn tại');
    return { product: p._id, name: p.name, price: p.price, quantity: i.quantity };
  });

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const user = await User.findById(userId);
  const discount = user && user.points >= 100 ? Math.round(subtotal * 0.05) : 0;
  const order = new Order({ user: userId, items, subtotal, discount, total: subtotal - discount, paymentMethod: input.paymentMethod, shipping: input.shipping });

  await reserveStock(items);
  try {
    const charge = await payment.charge({ orderId: String(order._id), amount: order.total ?? 0, method: input.paymentMethod });
    order.paymentStatus = charge.status;
    order.paymentRef = charge.reference;
    if (charge.status === 'paid') order.paidAt = new Date();
    await order.save();
  } catch (e) {
    await releaseStock(items);
    throw e;
  }
  await User.updateOne({ _id: userId }, { $inc: { points: earnedPoints(subtotal) } });
  return order;
}

export const myOrders = (userId: string) => Order.find({ user: userId }).sort({ createdAt: -1 });

/** Owners can read their own order (used to poll a pending transfer); staff/admin can read any. */
export async function getOrder(id: string, userId: string, privileged: boolean) {
  const o = await Order.findById(id);
  if (!o || (!privileged && String(o.user) !== userId)) throw new HttpError(404, 'Không tìm thấy đơn hàng');
  return o;
}

export async function markPaid(id: string) {
  const o = await Order.findOneAndUpdate({ _id: id, paymentStatus: 'unpaid' }, { paymentStatus: 'paid', paidAt: new Date() }, { new: true });
  if (o) return o;
  const existing = await Order.findById(id);
  if (!existing) throw new HttpError(404, 'Không tìm thấy đơn hàng');
  return existing;
}

/** Bank webhook: match the transfer code in the memo, require the full amount, ignore repeats. */
export async function confirmTransfer(input: { content: string; amount: number }) {
  const code = input.content.match(/PC[0-9A-F]{8}/i)?.[0].toUpperCase();
  if (!code) return { matched: false as const, reason: 'no-code' };
  const order = await Order.findOne({ paymentMethod: 'bank', paymentRef: code });
  if (!order) return { matched: false as const, reason: 'no-order' };
  if (order.paymentStatus === 'paid') return { matched: true as const, orderId: String(order._id), already: true };
  if (input.amount < (order.total ?? 0)) return { matched: false as const, reason: 'amount-too-low' };
  await markPaid(String(order._id));
  return { matched: true as const, orderId: String(order._id), already: false };
}

export const allOrders = () => Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(200);

export async function setOrderStatus(id: string, status: string) {
  if (status === 'cancelled') {
    // Only the request that actually flips the status sees the old document, so stock and points are returned once.
    const before = await Order.findOneAndUpdate({ _id: id, status: { $ne: 'cancelled' } }, { status });
    if (before) {
      await releaseStock(before.items);
      const points = earnedPoints(before.subtotal ?? 0);
      await User.updateOne({ _id: before.user }, [{ $set: { points: { $max: [0, { $subtract: ['$points', points] }] } } }], { updatePipeline: true });
    }
  } else {
    // An order only moves forward: pending, processing, shipping, delivered.
    const reachable = ORDER_STATUSES.slice(0, ORDER_STATUSES.findIndex((s) => s === status) + 1);
    const o = await Order.findOneAndUpdate({ _id: id, status: { $in: reachable } }, { status }, { new: true });
    if (o) return o;
  }
  const current = await Order.findById(id);
  if (!current) throw new HttpError(404, 'Không tìm thấy đơn hàng');
  if (current.status === status) return current;
  throw new HttpError(409, current.status === 'cancelled' ? 'Đơn đã hủy và đã hoàn tồn kho, không thể mở lại' : 'Không thể chuyển đơn về trạng thái trước đó');
}
