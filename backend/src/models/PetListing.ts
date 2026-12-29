import { Schema, model } from 'mongoose';

const petListingSchema = new Schema(
  {
    name: { type: String, required: true },
    species: { type: String, enum: ['dog', 'cat', 'rabbit', 'bird', 'other'], required: true },
    breed: { type: String, default: '' },
    ageMonths: { type: Number, default: 2 },
    ageLabel: { type: String, default: '' },
    gender: { type: String, enum: ['male', 'female', 'unknown'], default: 'unknown' },
    price: { type: Number, required: true, min: 0 },
    location: { type: String, default: 'Toàn quốc' },
    description: { type: String, default: '' },
    emoji: { type: String, default: '🐶' },
    image: { type: String, default: '' },
    sellerAvatar: { type: String, default: '' },
    sellerReviews: { type: Number, default: 0 },
    sellerType: { type: String, enum: ['shop', 'personal'], default: 'personal' },
    seller: { type: Schema.Types.ObjectId, ref: 'User' },
    sellerName: { type: String, default: '' },
    sellerRating: { type: Number, default: 5 },
    verified: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['available', 'sold'], default: 'available' },
    // Listings from staff/customers stay hidden until an admin approves them.
    approval: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'approved' },
  },
  { timestamps: true },
);

petListingSchema.index({ name: 'text', breed: 'text', description: 'text' });

export const PetListing = model('PetListing', petListingSchema);
