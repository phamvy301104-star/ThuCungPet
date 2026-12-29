import { z } from 'zod';
import { TIME_SLOTS } from '../models/Booking.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Tên tối thiểu 2 ký tự'),
  email: z.string().trim().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
  phone: z.string().trim().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Email không hợp lệ'),
  password: z.string().min(1, 'Nhập mật khẩu'),
});

export const googleLoginSchema = z.object({
  credential: z.string().min(20).max(4096),
  password: z.string().min(1).max(200).optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).optional(),
  phone: z.string().trim().optional(),
  address: z.string().trim().optional(),
  avatar: z.string().trim().optional(),
});

export const serviceSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().optional(),
  category: z.enum(['bath', 'grooming', 'nails', 'health', 'spa']),
  petTypes: z.array(z.enum(['dog', 'cat', 'other'])).optional(),
  price: z.number().min(0),
  durationMin: z.number().min(10).optional(),
  icon: z.string().optional(),
  image: z.string().max(500).optional(),
  active: z.boolean().optional(),
});

export const bookingSchema = z.object({
  service: z.string().min(1),
  petType: z.enum(['dog', 'cat', 'other']),
  petName: z.string().trim().optional(),
  date: z.string().min(8),
  timeSlot: z.enum(TIME_SLOTS, 'Khung giờ không hợp lệ'),
  note: z.string().max(500).optional(),
});

export const bookingStatusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'completed', 'cancelled']),
});

export const petListingSchema = z.object({
  name: z.string().min(2),
  species: z.enum(['dog', 'cat', 'rabbit', 'bird', 'other']),
  breed: z.string().optional(),
  ageMonths: z.number().min(0).optional(),
  gender: z.enum(['male', 'female', 'unknown']).optional(),
  price: z.number().min(0),
  location: z.string().optional(),
  description: z.string().max(2000).optional(),
  emoji: z.string().optional(),
  image: z.string().optional(),
  verified: z.boolean().optional(),
  featured: z.boolean().optional(),
});

export const productSchema = z.object({
  name: z.string().min(2),
  category: z.enum(['food', 'toys', 'bed', 'grooming', 'accessories', 'health']),
  brand: z.string().optional(),
  forPet: z.array(z.enum(['dog', 'cat', 'other'])).optional(),
  price: z.number().min(0),
  oldPrice: z.number().min(0).optional(),
  stock: z.number().min(0).optional(),
  emoji: z.string().optional(),
  image: z.string().optional(),
  featured: z.boolean().optional(),
  description: z.string().max(2000).optional(),
});

export const orderSchema = z.object({
  items: z.array(z.object({ product: z.string().min(1), quantity: z.number().int().min(1).max(99) })).min(1, 'Giỏ hàng trống'),
  paymentMethod: z.enum(['cod', 'card', 'momo', 'vnpay', 'bank']).default('cod'),
  shipping: z.object({
    name: z.string().min(2, 'Nhập họ tên'),
    phone: z.string().min(8, 'Nhập số điện thoại'),
    address: z.string().min(5, 'Nhập địa chỉ'),
  }),
});

export const orderStatusSchema = z.object({
  status: z.enum(['pending', 'processing', 'shipping', 'delivered', 'cancelled']),
});

export const postSchema = z.object({
  content: z.string().trim().min(1, 'Nội dung trống').max(3000),
  kind: z.enum(['post', 'pet', 'product', 'poll']).optional(),
  category: z.enum(['dog', 'cat', 'trade', 'experience', 'qa']).optional(),
  emoji: z.string().optional(),
  price: z.number().min(0).optional(),
  petLabel: z.string().trim().max(120).optional(),
  tags: z.array(z.string().trim().max(40)).max(6).optional(),
  images: z.array(z.string().max(500)).max(6).optional(),
  video: z.string().max(500).optional(),
  pollOptions: z.array(z.string().trim().min(1).max(120)).min(2, 'Cần ít nhất 2 lựa chọn').max(6).optional(),
});

export const commentSchema = z.object({ content: z.string().trim().min(1).max(1000) });

export const voteSchema = z.object({ option: z.number().int().min(0).max(5) });

export const postStatusSchema = z.object({ status: z.enum(['pending', 'approved', 'rejected']) });

export const approvalSchema = z.object({ approval: z.enum(['pending', 'approved', 'rejected']) });

export const userRoleSchema = z.object({ role: z.enum(['user', 'staff', 'admin'], 'Vai trò không hợp lệ') });

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Nhập họ tên'),
  phone: z.string().trim().min(8, 'Nhập số điện thoại'),
  email: z.string().trim().email('Email không hợp lệ').optional().or(z.literal('')),
  subject: z.string().min(1, 'Chọn chủ đề'),
  message: z.string().trim().min(5, 'Nội dung quá ngắn').max(500),
});

// Empty string clears a link; anything else must be an absolute http(s) URL (blocks javascript:/data: links).
const socialUrl = z
  .string()
  .trim()
  .max(300)
  .refine((s) => s === '' || /^https?:\/\/[^\s]+$/i.test(s), 'Link phải bắt đầu bằng http:// hoặc https://');

export const socialSettingsSchema = z.object({
  social: z.object({
    facebook: socialUrl.optional(),
    instagram: socialUrl.optional(),
    tiktok: socialUrl.optional(),
    youtube: socialUrl.optional(),
    zalo: socialUrl.optional(),
    discord: socialUrl.optional(),
  }),
});

export const bankSettingsSchema = z.object({
  bank: z.object({
    bankCode: z.string().trim().regex(/^[A-Za-z0-9]{2,12}$/, 'Mã ngân hàng không hợp lệ'),
    bankName: z.string().trim().max(60).default(''),
    accountNo: z.string().trim().regex(/^\d{6,20}$/, 'Số tài khoản gồm 6–20 chữ số'),
    accountName: z.string().trim().min(2, 'Nhập tên chủ tài khoản').max(60),
  }),
});

export const aiChatSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  history: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() })).max(20).optional(),
});

export const recognizeSchema = z.object({
  fileName: z.string().optional(),
  image: z.string().max(7_000_000).optional(),
});
