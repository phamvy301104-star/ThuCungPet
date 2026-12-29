import { CalendarCheck, Users, PawPrint } from 'lucide-react';
import { Magnetic, PetStage } from '@/components/animations';
import { LinkButton } from '@/components/ui';

export function HomeHero() {
  return (
    <PetStage>
      <div className="space-y-4 sm:space-y-5">
        <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium">
          <PawPrint className="h-4 w-4 text-brand-200" /> Nền tảng chăm sóc thú cưng toàn diện
        </span>
        <h1 className="text-5xl font-black leading-[1.05] sm:text-6xl xl:text-7xl">
          <span className="neon-text">DichVuPet</span>
        </h1>
        <p className="text-lg font-semibold sm:text-2xl">Dịch vụ <span className="text-brand-200">•</span> Mua bán <span className="text-brand-200">•</span> Cộng đồng <span className="text-brand-200">•</span> AI</p>
        <p className="max-w-md text-sm text-[#54428f]">Chăm sóc, mua sắm, kết nối và chia sẻ mọi khoảnh khắc cùng thú cưng của bạn trong một hệ sinh thái duy nhất.</p>
        <div className="flex flex-wrap gap-3 pt-1">
          <Magnetic><LinkButton to="/dich-vu" size="lg" icon={<CalendarCheck className="h-5 w-5" />}>Đặt dịch vụ ngay</LinkButton></Magnetic>
          <Magnetic><LinkButton to="/cong-dong" variant="glass" size="lg" icon={<Users className="h-5 w-5" />}>Tham gia cộng đồng</LinkButton></Magnetic>
        </div>
      </div>
    </PetStage>
  );
}
