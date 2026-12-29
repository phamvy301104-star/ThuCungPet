import { Schema, model } from 'mongoose';

export const BOOKING_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'] as const;

/** Start times the shop offers; keep in step with `timeSlots` in frontend/src/lib/constants.ts. */
export const TIME_SLOTS = ['09:00', '10:30', '13:00', '15:00', '16:30'] as const;

/** How many bookings of one service can share a time slot. */
export const SLOT_CAPACITY = 2;

const bookingSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    service: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
    petType: { type: String, enum: ['dog', 'cat', 'other'], required: true },
    petName: { type: String, default: '' },
    date: { type: Date, required: true },
    timeSlot: { type: String, required: true },
    note: { type: String, default: '' },
    status: { type: String, enum: BOOKING_STATUSES, default: 'pending' },
    // Place taken in the slot (1..SLOT_CAPACITY); removed on cancel. Bookings made before this field existed have none.
    seat: { type: Number, min: 1, max: SLOT_CAPACITY },
  },
  { timestamps: true },
);

// The database itself refuses to give the same place in a slot twice, however many requests arrive at once.
bookingSchema.index({ service: 1, date: 1, timeSlot: 1, seat: 1 }, { unique: true, partialFilterExpression: { seat: { $exists: true } } });

export const Booking = model('Booking', bookingSchema);
