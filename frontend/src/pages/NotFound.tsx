import { LinkButton } from '@/components/ui';

export default function NotFound() {
  return (
    <div className="glass mx-auto my-10 flex max-w-xl flex-col items-center gap-3 rounded-3xl px-6 py-16 text-center">
      <span className="text-6xl">🐕‍🦺</span>
      <h1 className="text-3xl font-extrabold">404 – Lạc đường rồi!</h1>
      <p className="text-brand-100/80">Trang bạn tìm không tồn tại hoặc đã được di chuyển.</p>
      <LinkButton to="/" className="mt-3">Về trang chủ</LinkButton>
    </div>
  );
}
