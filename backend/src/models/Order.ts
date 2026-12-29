import { Schema, model } from 'mongoose';

export const ORDER_STATUSES = ['pending', 'processing', 'shipping', 'delivered', 'cancelled'] as const;

const orderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: [
      {
        product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        name: String,
        price: Number,
        quantity: { type: Number, min: 1 },
      },
    ],
    subtotal: Number,
    discount: { type: Number, default: 0 },
    total: Number,
    paymentMethod: { type: String, enum: ['cod', 'card', 'momo', 'vnpay', 'bank'], default: 'cod' },
    paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
    paymentRef: String,
    paidAt: Date,
    status: { type: String, enum: ORDER_STATUSES, default: 'pending' },
    shipping: { name: String, phone: String, address: String },
  },
  { timestamps: true },
);

export const Order = model('Order', orderSchema);
