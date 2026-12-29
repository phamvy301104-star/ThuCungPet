import { Service } from '../../models/Service.js';
import type { AiChatProvider } from './provider.js';

const money = (n: number) => `${n.toLocaleString('vi-VN')}đ`;

const topics: { keys: string[]; answer: string }[] = [
  {
    keys: ['tiêm', 'vaccine', 'vắc xin', 'phòng'],
    answer:
      'Lịch tiêm cơ bản: chó con tiêm 5 bệnh lúc 6–8 tuần, nhắc lại sau 3–4 tuần, tiêm dại lúc 12 tuần. Mèo con tiêm 3–4 bệnh lúc 8 tuần và nhắc lại sau 3–4 tuần. Hãy đặt lịch "Khám sức khỏe" để bác sĩ tư vấn chính xác theo tình trạng bé nhé.',
  },
  {
    keys: ['ăn', 'thức ăn', 'dinh dưỡng', 'hạt'],
    answer:
      'Chó trưởng thành nên ăn 2 bữa/ngày, mèo 3–4 bữa nhỏ. Chọn thức ăn đúng độ tuổi, đủ đạm, tránh socola, hành, nho và xương nấu chín. Cửa hàng DichVuPet có đủ hạt Royal Canin, Whiskas, Pedigree cho bạn tham khảo.',
  },
  {
    keys: ['tắm', 'vệ sinh', 'rửa'],
    answer:
      'Chó nên tắm 1–2 tuần/lần, mèo 3–4 tuần/lần bằng sữa tắm chuyên dụng. Sau khi tắm cần sấy khô kỹ để tránh nấm da.',
  },
  {
    keys: ['rụng lông', 'lông', 'chải'],
    answer:
      'Rụng lông nhiều có thể do thay lông mùa, thiếu dinh dưỡng hoặc stress. Chải lông 3–4 lần/tuần và bổ sung omega-3. Nếu lông rụng thành mảng, hãy đưa bé đi khám nhé.',
  },
  {
    keys: ['nôn', 'tiêu chảy', 'bỏ ăn', 'ốm', 'bệnh', 'mệt'],
    answer:
      'Nếu bé nôn/tiêu chảy hơn 24 giờ, bỏ ăn, li bì hoặc có máu, hãy đưa đến phòng khám ngay. Trong lúc chờ, cho bé uống nước ấm và nhịn ăn nhẹ vài giờ. Đây chỉ là tư vấn tham khảo, không thay thế bác sĩ thú y.',
  },
  {
    keys: ['giờ', 'địa chỉ', 'liên hệ', 'hotline'],
    answer:
      'DichVuPet mở cửa Thứ 2 – Chủ nhật, 08:00 – 21:00. Địa chỉ: 123 Đinh Bộ Lĩnh, P.25, Q. Bình Thạnh, TP.HCM. Hotline: 1900 6686.',
  },
];

export const ruleBasedChat: AiChatProvider = {
  name: 'rule-based',
  async reply(message) {
    const text = message.toLowerCase();
    const suggestions = ['Lịch tiêm phòng cho chó con', 'Bảng giá dịch vụ', 'Chế độ ăn cho mèo', 'Giờ mở cửa'];

    if (/(giá|bảng giá|bao nhiêu|chi phí)/.test(text) || text.includes('dịch vụ')) {
      const services = await Service.find({ active: true }).sort({ price: 1 }).limit(8).lean();
      const lines = services.map((s) => `• ${s.icon} ${s.name}: từ ${money(s.price)}`).join('\n');
      return { reply: `Bảng giá dịch vụ tại DichVuPet:\n${lines}\n\nBạn có thể đặt lịch ngay ở trang Dịch vụ.`, suggestions };
    }

    const hit = topics.find((t) => t.keys.some((k) => text.includes(k)));
    if (hit) return { reply: hit.answer, suggestions };

    if (/(xin chào|chào|hello|hi\b)/.test(text)) {
      return { reply: 'Xin chào! Mình là trợ lý AI của DichVuPet 🐾. Mình có thể tư vấn chăm sóc, dinh dưỡng, tiêm phòng và bảng giá dịch vụ.', suggestions };
    }

    return {
      reply:
        'Mình chưa chắc về câu hỏi này. Bạn thử hỏi về tiêm phòng, dinh dưỡng, tắm rửa, bảng giá hoặc giờ mở cửa nhé — hoặc liên hệ hotline 1900 6686 để được hỗ trợ trực tiếp.',
      suggestions,
    };
  },
};
