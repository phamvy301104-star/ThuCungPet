import type { PostCategory, ProductCategory, Service, Species, PetType } from '@/types';

export const serviceCategories: { key: Service['category'] | 'all'; label: string }[] = [
  { key: 'all', label: 'Tất cả' },
  { key: 'bath', label: 'Tắm & Vệ sinh' },
  { key: 'grooming', label: 'Cắt tỉa' },
  { key: 'nails', label: 'Cắt móng' },
  { key: 'spa', label: 'Spa' },
  { key: 'health', label: 'Sức khỏe' },
];

export const petTypeOptions: { key: PetType; label: string; emoji: string }[] = [
  { key: 'dog', label: 'Chó', emoji: '🐶' },
  { key: 'cat', label: 'Mèo', emoji: '🐱' },
  { key: 'other', label: 'Khác', emoji: '🐾' },
];

export const timeSlots = ['09:00', '10:30', '13:00', '15:00', '16:30'];

export const productCategories: { key: ProductCategory; label: string; emoji: string }[] = [
  { key: 'food', label: 'Thức ăn', emoji: '🥫' },
  { key: 'toys', label: 'Đồ chơi', emoji: '🧸' },
  { key: 'bed', label: 'Giường & Nệm', emoji: '🛏️' },
  { key: 'grooming', label: 'Vệ sinh & Grooming', emoji: '🧴' },
  { key: 'accessories', label: 'Phụ kiện', emoji: '🦮' },
  { key: 'health', label: 'Sức khỏe', emoji: '💊' },
];

export const speciesOptions: { key: Species | 'all'; label: string; emoji: string }[] = [
  { key: 'all', label: 'Tất cả', emoji: '🐾' },
  { key: 'dog', label: 'Chó', emoji: '🐶' },
  { key: 'cat', label: 'Mèo', emoji: '🐱' },
  { key: 'rabbit', label: 'Thỏ', emoji: '🐰' },
  { key: 'bird', label: 'Chim', emoji: '🦜' },
  { key: 'other', label: 'Khác', emoji: '🐹' },
];

export const postCategories: { key: PostCategory | 'all'; label: string; emoji: string }[] = [
  { key: 'all', label: 'Tất cả', emoji: '🌈' },
  { key: 'dog', label: 'Chó', emoji: '🐶' },
  { key: 'cat', label: 'Mèo', emoji: '🐱' },
  { key: 'trade', label: 'Mua bán', emoji: '🛍️' },
  { key: 'experience', label: 'Kinh nghiệm', emoji: '📖' },
  { key: 'qa', label: 'Hỏi đáp', emoji: '❓' },
];

export const bookingStatusLabel = { pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận', completed: 'Hoàn thành', cancelled: 'Đã hủy' } as const;
export const bookingStatusTone = { pending: 'amber', confirmed: 'green', completed: 'blue', cancelled: 'red' } as const;

export const orderStatusLabel = { pending: 'Chờ xử lý', processing: 'Đang chuẩn bị', shipping: 'Đang giao', delivered: 'Đã giao', cancelled: 'Đã hủy' } as const;
export const orderStatusTone = { pending: 'amber', processing: 'violet', shipping: 'blue', delivered: 'green', cancelled: 'red' } as const;

export const paymentLabel = { cod: 'Thanh toán khi nhận hàng', bank: 'Chuyển khoản QR', card: 'Thẻ ngân hàng', momo: 'Ví MoMo', vnpay: 'VNPay' } as const;
