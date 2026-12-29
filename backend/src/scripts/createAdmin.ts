import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';

// Usage: npm run create-admin -- <email> <password> "<name>"
// Creates the account, or promotes/resets it when the email already exists. Never touches other data.
const [email, password, name = 'Quản trị viên'] = process.argv.slice(2);

if (!email || !password || password.length < 8) {
  console.error('Usage: npm run create-admin -- <email> <password (>= 8 chars)> "<name>"');
  process.exit(1);
}

await connectDB();
const hash = await bcrypt.hash(password, 10);
const user = await User.findOneAndUpdate(
  { email: email.toLowerCase() },
  { $set: { password: hash, role: 'admin', verified: true }, $setOnInsert: { name } },
  { upsert: true, new: true },
);
console.log(`Admin ready: ${user.email}`);
await mongoose.disconnect();
