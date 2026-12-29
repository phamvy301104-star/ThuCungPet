import { Schema, model, type InferSchemaType } from 'mongoose';

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Google-only accounts have no password.
    password: { type: String, select: false, required: function (this: { googleId?: string | null }) { return !this.googleId; } },
    googleId: { type: String, select: false, unique: true, sparse: true },
    role: { type: String, enum: ['user', 'admin', 'staff'], default: 'user' },
    phone: { type: String, default: '' },
    address: { type: String, default: '' },
    avatar: { type: String, default: '' },
    verified: { type: Boolean, default: false },
    points: { type: Number, default: 0 },
    favorites: [{ type: Schema.Types.ObjectId, ref: 'PetListing' }],
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof userSchema>;
export const User = model('User', userSchema);
