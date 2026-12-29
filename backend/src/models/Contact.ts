import { Schema, model } from 'mongoose';

const contactSchema = new Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: '' },
    subject: { type: String, required: true },
    message: { type: String, required: true, maxlength: 500 },
    handled: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Contact = model('Contact', contactSchema);
