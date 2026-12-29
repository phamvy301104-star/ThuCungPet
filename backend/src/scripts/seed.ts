import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Service } from '../models/Service.js';
import { Product } from '../models/Product.js';
import { PetListing } from '../models/PetListing.js';
import { Post } from '../models/Post.js';
import { Booking } from '../models/Booking.js';
import { Order } from '../models/Order.js';
import { Contact } from '../models/Contact.js';

const img = (p: string) => `/images/${p}`;
const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000);

const services = [
  { name: 'Tắm & Vệ sinh', slug: 'tam-ve-sinh', category: 'bath', icon: '🛁', image: img('services/bath.jpg'), price: 150000, durationMin: 60, petTypes: ['dog', 'cat'], description: 'Làm sạch, khử mùi, chăm sóc da lông.' },
  { name: 'Cắt tỉa lông', slug: 'cat-tia-long', category: 'grooming', icon: '✂️', image: img('services/trim.jpg'), price: 200000, durationMin: 90, petTypes: ['dog', 'cat'], description: 'Tạo kiểu, cắt tỉa theo giống và yêu cầu.' },
  { name: 'Cắt móng', slug: 'cat-mong', category: 'nails', icon: '💅', image: img('services/nails.jpg'), price: 80000, durationMin: 20, petTypes: ['dog', 'cat', 'other'], description: 'Cắt, giũa móng an toàn, không đau.' },
  { name: 'Spa & Chăm sóc', slug: 'spa-cham-soc', category: 'spa', icon: '🧖', image: img('services/spa.jpg'), price: 300000, durationMin: 120, petTypes: ['dog', 'cat'], description: 'Thư giãn, dưỡng lông, phục hồi da.' },
  { name: 'Khám sức khỏe', slug: 'kham-suc-khoe', category: 'health', icon: '🩺', image: img('home/svc-health.jpg'), price: 250000, durationMin: 45, petTypes: ['dog', 'cat', 'other'], description: 'Khám tổng quát cùng bác sĩ thú y.' },
  { name: 'Tiêm phòng', slug: 'tiem-phong', category: 'health', icon: '💉', image: img('home/svc-health.jpg'), price: 180000, durationMin: 30, petTypes: ['dog', 'cat'], description: 'Vaccine đầy đủ, theo dõi sau tiêm.' },
  { name: 'Tắm trị nấm & ve', slug: 'tam-tri-nam', category: 'bath', icon: '🧴', image: img('services/bath.jpg'), price: 220000, durationMin: 75, petTypes: ['dog', 'cat'], description: 'Điều trị nấm da, ve rận bằng thảo dược.' },
  { name: 'Grooming trọn gói', slug: 'grooming-tron-goi', category: 'grooming', icon: '🌸', image: img('services/trim.jpg'), price: 450000, durationMin: 150, petTypes: ['dog', 'cat'], description: 'Tắm, sấy, cắt tỉa, vệ sinh tai, cắt móng.' },
];

const products = [
  { name: 'Thức ăn Royal Canin Medium Adult 3kg', category: 'food', brand: 'Royal Canin', forPet: ['dog'], price: 595000, oldPrice: 699000, rating: 4.9, reviews: 2400, image: img('shop/p-royal.jpg'), emoji: '🥫', featured: true },
  { name: 'Thức ăn Whiskas Adult 1.2kg', category: 'food', brand: 'Whiskas', forPet: ['cat'], price: 159000, oldPrice: 199000, rating: 4.8, reviews: 1600, image: img('shop/p-whiskas.jpg'), emoji: '🐟', featured: true },
  { name: 'Đồ chơi cá mập phát tiếng', category: 'toys', brand: 'Pedigree', forPet: ['dog', 'cat'], price: 89000, oldPrice: 99000, rating: 4.9, reviews: 3100, image: img('shop/p-shark.jpg'), emoji: '🦈', featured: true },
  { name: 'Giường ngủ tai gấu cao cấp', category: 'bed', brand: 'Catit', forPet: ['dog', 'cat'], price: 349000, rating: 4.8, reviews: 1200, image: img('shop/p-bed.jpg'), emoji: '🛏️', featured: true },
  { name: 'Bộ grooming cắt tỉa lông 5 in 1', category: 'grooming', brand: 'Pedigree', forPet: ['dog', 'cat'], price: 749000, oldPrice: 999000, rating: 4.8, reviews: 632, image: img('shop/p-groom.jpg'), emoji: '💈', featured: true },
  { name: 'Dây đeo ngực cho chó size M - L', category: 'accessories', brand: 'Pedigree', forPet: ['dog'], price: 129000, rating: 4.8, reviews: 987, image: img('shop/p-harness.jpg'), emoji: '🦮', featured: true },
  { name: 'Máy lọc nước tự động cho mèo 2.5L', category: 'accessories', brand: 'Catit', forPet: ['cat'], price: 469000, oldPrice: 569000, rating: 4.9, reviews: 1900, image: img('shop/p-fountain.jpg'), emoji: '⛲' },
  { name: 'Nhà vệ sinh cho mèo khử mùi', category: 'accessories', brand: 'Catit', forPet: ['cat'], price: 599000, rating: 4.8, reviews: 742, image: img('shop/p-litter.jpg'), emoji: '🚽' },
  { name: 'Sữa tắm dưỡng lông cho chó mèo 500ml', category: 'grooming', brand: 'Whiskas', forPet: ['dog', 'cat'], price: 159000, oldPrice: 199000, rating: 4.8, reviews: 1100, image: img('shop/p-shampoo.jpg'), emoji: '🧴' },
  { name: 'Áo cho thú cưng mùa đông', category: 'accessories', brand: 'Royal Canin', forPet: ['dog', 'cat'], price: 189000, rating: 4.8, reviews: 506, image: img('shop/p-jacket.jpg'), emoji: '🧥' },
];

const pets = [
  { name: 'Corgi Pembroke', species: 'dog', breed: 'Corgi', ageMonths: 3, gender: 'male', price: 18000000, location: 'TP. Hồ Chí Minh', image: img('pets/corgi.jpg'), emoji: '🐕', sellerType: 'shop', sellerName: 'DichVuPet Shop', sellerRating: 4.9, sellerReviews: 12000, verified: true, featured: true },
  { name: 'Mèo Anh Lông Ngắn', species: 'cat', breed: 'British Shorthair', ageMonths: 2, gender: 'female', price: 7500000, location: 'Hà Nội', image: img('pets/british.jpg'), emoji: '🐱', sellerType: 'personal', sellerName: 'Nguyễn Minh Tâm', sellerAvatar: img('pets/av-tam.jpg'), sellerRating: 4.8, sellerReviews: 56 },
  { name: 'Golden Retriever', species: 'dog', breed: 'Golden Retriever', ageMonths: 2, gender: 'male', price: 15000000, location: 'Đà Nẵng', image: img('pets/golden.jpg'), emoji: '🦮', sellerType: 'shop', sellerName: 'Happy Pet Shop', sellerRating: 4.9, sellerReviews: 980, verified: true, featured: true },
  { name: 'Mèo Maine Coon', species: 'cat', breed: 'Maine Coon', ageMonths: 5, gender: 'female', price: 12000000, location: 'TP. Hồ Chí Minh', image: img('pets/maine.jpg'), emoji: '😺', sellerType: 'personal', sellerName: 'Lê Quỳnh Anh', sellerAvatar: img('pets/av-anh.jpg'), sellerRating: 4.8, sellerReviews: 74 },
  { name: 'Poodle Tiny', species: 'dog', breed: 'Poodle', ageMonths: 2, gender: 'female', price: 9000000, location: 'TP. Hồ Chí Minh', image: img('pets/poodle.jpg'), emoji: '🐩', sellerType: 'shop', sellerName: 'PetHouse VN', sellerRating: 4.9, sellerReviews: 1200, verified: true, featured: true },
  { name: 'Samoyed', species: 'dog', breed: 'Samoyed', ageMonths: 3, gender: 'male', price: 16000000, location: 'Hà Nội', image: img('pets/samoyed.jpg'), emoji: '🐶', sellerType: 'personal', sellerName: 'Trần Đức Huy', sellerAvatar: img('pets/av-huy.jpg'), sellerRating: 4.8, sellerReviews: 42 },
  { name: 'Thỏ Holland Lop', species: 'rabbit', breed: 'Holland Lop', ageMonths: 2, gender: 'male', price: 2500000, location: 'Cần Thơ', image: img('pets/rabbit.jpg'), emoji: '🐰', sellerType: 'personal', sellerName: 'Phạm Thảo Vy', sellerAvatar: img('pets/av-vy.jpg'), sellerRating: 5, sellerReviews: 33 },
  { name: 'Vẹt Lovebird', species: 'bird', breed: 'Lovebird', ageMonths: 4, gender: 'unknown', price: 1800000, location: 'Đà Nẵng', image: img('pets/lovebird.jpg'), emoji: '🦜', sellerType: 'shop', sellerName: 'Exotic Pet Shop', sellerRating: 4.9, sellerReviews: 201, verified: true },
];

async function seed() {
  await connectDB();
  await Promise.all([User.deleteMany({}), Service.deleteMany({}), Product.deleteMany({}), PetListing.deleteMany({}), Post.deleteMany({}), Booking.deleteMany({}), Order.deleteMany({}), Contact.deleteMany({})]);

  const hash = (p: string) => bcrypt.hash(p, 10);
  const [admin, staff, demo, minhAnh, thaoVy] = await User.create([
    { name: 'DichVuPet Shop', email: 'admin@dichvupet.vn', password: await hash('Admin@123'), role: 'admin', points: 500, verified: true },
    { name: 'Lê Nhân Viên', email: 'staff@dichvupet.vn', password: await hash('Staff@123'), role: 'staff', points: 60, verified: true },
    { name: 'Nguyễn Demo', email: 'user@dichvupet.vn', password: await hash('User@123'), phone: '0900000000', address: '123 Đinh Bộ Lĩnh, Bình Thạnh, TP.HCM', points: 120 },
    { name: 'Minh Anh', email: 'minhanh@dichvupet.vn', password: await hash('User@123'), avatar: img('community/av-minhanh.jpg'), points: 40, verified: true },
    { name: 'Thảo Vy', email: 'thaovy@dichvupet.vn', password: await hash('User@123'), avatar: img('community/av-thaovy.jpg'), points: 20 },
  ]);

  const createdServices = await Service.insertMany(services.map((s, i) => ({ ...s, order: i + 1 })) as never[]);
  const createdProducts = await Product.insertMany(products.map((p, i) => ({ ...p, rank: i + 1 })) as never[]);
  await PetListing.insertMany(pets.map((p, i) => ({ ...p, createdAt: new Date(Date.now() - i * 60_000) })) as never[]);

  await Post.create([
    {
      author: minhAnh._id, category: 'cat', groupName: 'Cộng đồng Mèo Cưng', createdAt: hoursAgo(2), status: 'approved',
      content: 'Bé mèo Anh lông ngắn nhà mình tròn 3 tháng tuổi, cực kỳ quấn người, ăn khỏe và đã biết đi vệ sinh đúng chỗ. Ai quan tâm inbox mình nhé! 💜',
      images: [img('community/cat-grid.jpg')], extraLikes: 1200, extraComments: 184, extraShares: 59,
      comments: [
        { author: thaoVy._id, content: 'Bé còn không bạn ơi? Giá bao nhiêu vậy bạn? 🥰', createdAt: hoursAgo(2) },
        { author: minhAnh._id, content: 'Dạ còn nha bạn, bé mình để lại 6.500.000đ ạ 💜', createdAt: hoursAgo(1) },
      ],
    },
    {
      author: admin._id, category: 'trade', groupName: 'Cửa hàng thú cưng', createdAt: hoursAgo(5), price: 18000000, petLabel: 'Corgi (Đực)', status: 'approved',
      content: '🔥 Mở bán lứa Corgi mới! 🐶\nSức khỏe tốt, đã tiêm phòng đầy đủ, nhanh tay nhận ưu đãi trong tuần này nhé!',
      images: [img('community/corgi.jpg')], tags: ['Đã tiêm phòng', 'Có sổ sức khỏe'], extraLikes: 2400, extraComments: 312, extraShares: 127,
    },
    { author: demo._id, category: 'experience', status: 'approved', content: 'Chia sẻ kinh nghiệm: chó con nên tắm lần đầu sau khi tiêm đủ mũi 5 bệnh, dùng sữa tắm chuyên dụng và sấy khô kỹ để tránh nấm da.', createdAt: hoursAgo(9), extraLikes: 86 },
    { author: thaoVy._id, category: 'qa', status: 'approved', content: 'Mèo nhà mình hay rụng lông vào mùa này, mọi người có tip chải lông hay bổ sung dinh dưỡng nào không ạ?', createdAt: hoursAgo(14), extraLikes: 23 },
    { author: demo._id, category: 'experience', status: 'pending', content: 'Mình vừa nhận nuôi một bé mèo hoang, mọi người cho mình xin ít kinh nghiệm chăm sóc ban đầu với ạ 🐾', createdAt: hoursAgo(1) },
  ]);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  await Booking.create({ user: demo._id, service: createdServices[0]._id, petType: 'dog', petName: 'Corgi – Bông', date: tomorrow, timeSlot: '13:00', status: 'confirmed' });

  // Orders & bookings spread across the last 6 months so the Dashboard's revenue chart,
  // growth percentages and today's schedule have real data to show.
  const buyers = [demo, minhAnh, thaoVy];
  const timeSlots = ['09:00', '10:30', '13:00', '15:00', '16:30'];
  const petNames = ['Lucky', 'Miu', 'Choco', 'Simmy', 'Bông', 'Mimi', 'Kitty', 'Rex'];

  function monthsAgoDate(monthsAgo: number, day: number, hour = 10) {
    const d = new Date();
    d.setMonth(d.getMonth() - monthsAgo);
    d.setDate(Math.min(day, 28));
    d.setHours(hour, 0, 0, 0);
    return d;
  }

  const orderDocs: Record<string, unknown>[] = [];
  for (let m = 5; m >= 0; m--) {
    const count = 3 + (m % 3);
    for (let i = 0; i < count; i++) {
      const buyer = buyers[(m + i) % buyers.length];
      const picks = [createdProducts[(m * 3 + i) % createdProducts.length], createdProducts[(m * 3 + i + 2) % createdProducts.length]];
      const items = picks.map((p, idx) => ({ product: p._id, name: p.name, price: p.price, quantity: 1 + ((i + idx) % 2) }));
      const subtotal = items.reduce((s, it) => s + it.price * it.quantity, 0);
      const discount = i % 4 === 0 ? Math.round(subtotal * 0.05) : 0;
      const statusPool = m === 0 ? (['pending', 'processing', 'shipping', 'delivered'] as const) : (['delivered', 'delivered', 'delivered', 'cancelled'] as const);
      const status = statusPool[i % statusPool.length];
      orderDocs.push({
        user: buyer._id, items, subtotal, discount, total: subtotal - discount,
        paymentMethod: (['cod', 'card', 'momo', 'vnpay'] as const)[i % 4],
        paymentStatus: status === 'cancelled' ? 'unpaid' : 'paid',
        status,
        shipping: { name: buyer.name, phone: `09${10_000_000 + m * 10_000 + i * 37}`, address: '12 Nguyễn Huệ, Quận 1, TP.HCM' },
        createdAt: monthsAgoDate(m, 3 + i * 5, 9 + i),
      });
    }
  }
  await Order.insertMany(orderDocs as never[]);

  const bookingDocs: Record<string, unknown>[] = [];
  for (let m = 5; m >= 0; m--) {
    const count = 2 + (m % 3);
    for (let i = 0; i < count; i++) {
      const buyer = buyers[(m + i + 1) % buyers.length];
      const service = createdServices[(m + i) % createdServices.length];
      const date = monthsAgoDate(m, 4 + i * 5);
      const statusPool = m === 0 ? (['pending', 'confirmed', 'completed'] as const) : (['completed', 'completed', 'cancelled'] as const);
      bookingDocs.push({
        user: buyer._id, service: service._id,
        petType: (['dog', 'cat', 'other'] as const)[i % 3],
        petName: petNames[(m * 3 + i) % petNames.length],
        date, timeSlot: timeSlots[i % timeSlots.length],
        status: statusPool[i % statusPool.length],
        createdAt: date,
      });
    }
  }

  const findService = (slug: string) => createdServices.find((s) => s.slug === slug) ?? createdServices[0];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  bookingDocs.push(
    { user: demo._id, service: findService('spa-cham-soc')._id, petType: 'dog', petName: 'Lucky', date: today, timeSlot: '09:00', status: 'confirmed' },
    { user: minhAnh._id, service: findService('kham-suc-khoe')._id, petType: 'cat', petName: 'Miu', date: today, timeSlot: '11:00', status: 'pending' },
    { user: thaoVy._id, service: findService('cat-tia-long')._id, petType: 'dog', petName: 'Choco', date: today, timeSlot: '14:00', status: 'confirmed' },
    { user: demo._id, service: findService('tiem-phong')._id, petType: 'cat', petName: 'Simmy', date: today, timeSlot: '16:30', status: 'pending' },
  );
  await Booking.insertMany(bookingDocs as never[]);

  console.log('[seed] done. admin@dichvupet.vn / Admin@123  |  staff@dichvupet.vn / Staff@123  |  user@dichvupet.vn / User@123');
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
