import type { RecognitionProvider, RecognitionResult } from './provider.js';

type Profile = Omit<RecognitionResult, 'confidence' | 'provider'>;

const profiles: Profile[] = [
  {
    species: 'dog',
    speciesLabel: 'Chó',
    breed: 'Golden Retriever',
    traits: ['Thân thiện', 'Thông minh', 'Năng động'],
    careTips: ['Chải lông 3–4 lần/tuần', 'Cần vận động 60 phút/ngày', 'Theo dõi cân nặng, dễ béo phì'],
  },
  {
    species: 'dog',
    speciesLabel: 'Chó',
    breed: 'Corgi Pembroke',
    traits: ['Vui nhộn', 'Chân ngắn', 'Thông minh'],
    careTips: ['Hạn chế nhảy cao để bảo vệ cột sống', 'Rụng lông nhiều, chải thường xuyên', 'Kiểm soát khẩu phần ăn'],
  },
  {
    species: 'cat',
    speciesLabel: 'Mèo',
    breed: 'Mèo Anh lông ngắn',
    traits: ['Điềm tĩnh', 'Quấn người', 'Dễ chăm sóc'],
    careTips: ['Chải lông 1–2 lần/tuần', 'Cho ăn đủ đạm', 'Vệ sinh khay cát hằng ngày'],
  },
  {
    species: 'cat',
    speciesLabel: 'Mèo',
    breed: 'Maine Coon',
    traits: ['Kích thước lớn', 'Hiền lành', 'Lông dài'],
    careTips: ['Chải lông mỗi ngày', 'Cần không gian rộng', 'Khám tổng quát định kỳ'],
  },
  {
    species: 'rabbit',
    speciesLabel: 'Thỏ',
    breed: 'Holland Lop',
    traits: ['Tai cụp', 'Nhút nhát', 'Hiền'],
    careTips: ['Cỏ khô là thức ăn chính', 'Kiểm tra răng định kỳ', 'Tránh nhiệt độ cao'],
  },
];

function hash(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h;
}

// Placeholder for a real vision model: picks a profile from filename keywords, else a stable pseudo-random one.
export const mockRecognition: RecognitionProvider = {
  name: 'mock-vision',
  async recognize({ fileName = '', image = '' }) {
    const name = fileName.toLowerCase();
    const keyed = profiles.find(
      (p) =>
        name.includes(p.breed.toLowerCase().split(' ')[0]) ||
        (name.includes('cat') || name.includes('meo') ? p.species === 'cat' : false) ||
        (name.includes('dog') || name.includes('cho') ? p.species === 'dog' : false) ||
        (name.includes('rabbit') || name.includes('tho') ? p.species === 'rabbit' : false),
    );
    const seed = hash(name + image.slice(0, 256));
    const profile = keyed ?? profiles[seed % profiles.length];
    return { ...profile, confidence: 0.82 + (seed % 15) / 100, provider: 'mock-vision' };
  },
};
