import { Link, type LinkProps } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/format';
import { Loader2 } from 'lucide-react';

type Variant = 'neon' | 'glass' | 'light' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

const variants: Record<Variant, string> = {
  neon: 'btn-neon',
  glass: 'glass text-white hover:bg-white/20',
  light: 'bg-[#ffffff] text-brand-700 hover:bg-[#f5f0ff] shadow-md',
  ghost: 'text-brand-100 hover:bg-white/10',
  danger: 'bg-rose-50 text-rose-600 border border-rose-500/30 hover:bg-rose-100',
};
const sizes: Record<Size, string> = { sm: 'px-3.5 py-1.5 text-sm', md: 'px-5 py-2.5 text-sm', lg: 'px-7 py-3.5 text-base' };

const base = 'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 select-none';

interface Common {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  className?: string;
}

export function Button({ variant = 'neon', size = 'md', icon, loading, className, children, ...rest }: Common & { loading?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <motion.button whileTap={{ scale: 0.96 }} className={cn(base, variants[variant], sizes[size], className)} disabled={loading || rest.disabled} {...(rest as object)}>
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </motion.button>
  );
}

export function LinkButton({ variant = 'neon', size = 'md', icon, className, children, ...rest }: Common & LinkProps) {
  return (
    <Link className={cn(base, variants[variant], sizes[size], 'hover:-translate-y-0.5', className)} {...rest}>
      {icon}
      {children}
    </Link>
  );
}
