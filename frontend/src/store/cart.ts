import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product } from '@/types';

export interface CartLine {
  product: Product;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
  add: (product: Product, quantity?: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (product, quantity = 1) =>
        set((s) => {
          const found = s.lines.find((l) => l.product._id === product._id);
          if (found) return { lines: s.lines.map((l) => (l === found ? { ...l, quantity: Math.min(99, l.quantity + quantity) } : l)) };
          return { lines: [...s.lines, { product, quantity }] };
        }),
      setQuantity: (id, quantity) =>
        set((s) => ({ lines: s.lines.map((l) => (l.product._id === id ? { ...l, quantity: Math.max(1, Math.min(99, quantity)) } : l)) })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.product._id !== id) })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'dichvupet_cart' },
  ),
);

export const cartCount = (lines: CartLine[]) => lines.reduce((n, l) => n + l.quantity, 0);
export const cartSubtotal = (lines: CartLine[]) => lines.reduce((n, l) => n + l.product.price * l.quantity, 0);
export const cartSavings = (lines: CartLine[]) =>
  lines.reduce((n, l) => n + Math.max(0, (l.product.oldPrice ?? l.product.price) - l.product.price) * l.quantity, 0);
