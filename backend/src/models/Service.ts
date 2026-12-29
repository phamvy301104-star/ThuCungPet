import { Schema, model } from 'mongoose';

const serviceSchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    category: { type: String, enum: ['bath', 'grooming', 'nails', 'health', 'spa'], required: true },
    petTypes: [{ type: String, enum: ['dog', 'cat', 'other'] }],
    price: { type: Number, required: true, min: 0 },
    durationMin: { type: Number, default: 60 },
    icon: { type: String, default: '🐾' },
    image: { type: String, default: '' },
    order: { type: Number, default: 99 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const Service = model('Service', serviceSchema);
