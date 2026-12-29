import { Link } from 'react-router-dom';
import { PawPrint } from 'lucide-react';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to="/" className={`group flex items-center gap-2.5 ${className}`} aria-label="DichVuPet – Trang chủ">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#b9a2ff] to-[#8b6cf6] shadow-[0_6px_16px_rgba(139,108,246,0.3)] transition-transform group-hover:rotate-12">
        <PawPrint className="h-6 w-6 text-[#ffffff]" fill="currentColor" />
      </span>
      <span className="text-xl font-extrabold tracking-tight text-[#2a1f6b]">
        DichVu<span className="text-[#8b6cf6]">Pet</span>
      </span>
    </Link>
  );
}
