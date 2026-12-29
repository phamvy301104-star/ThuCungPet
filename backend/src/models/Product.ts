import { Schema, model } from 'mongoose';

const productSchema = new Schema(
  {
    name: { type: String, required: true },
    category: { type: String, enum: ['food', 'toys', 'bed', 'grooming', 'accessories', 'health'], required: true },
    brand: { type: String, default: '' },
    forPet: [{ type: String, enum: ['dog', 'cat', 'other'] }],
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number },
    rating: { type: Number, default: 5 },
    reviews: { type: Number, default: 0 },
    stock: { type: Number, default: 100 },
    emoji: { type: String, default: '🦴' },
    image: { type: String, default: '' },
    rank: { type: Number, default: 999 },
    featured: { type: Boolean, default: false },
    description: { type: String, default: '' },
  },
  { timestamps: true },
);

productSchema.index({ name: 'text', brand: 'text' });

export const Product = model('Product', productSchema);
