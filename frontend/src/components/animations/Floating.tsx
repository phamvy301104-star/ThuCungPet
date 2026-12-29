import type { CSSProperties, ReactNode } from 'react';

interface FloatingProps {
  children: ReactNode;
  className?: string;
  /** seconds */
  duration?: number;
  delay?: number;
  amplitude?: number;
}

export function Floating({ children, className = '', duration = 6, delay = 0, amplitude = 14 }: FloatingProps) {
  const style: CSSProperties = {
    animation: `float ${duration}s ease-in-out ${delay}s infinite`,
    ['--float-y' as string]: `${amplitude}px`,
  };
  return (
    <div className={className} style={style}>
      {children}
    </div>
  );
}
