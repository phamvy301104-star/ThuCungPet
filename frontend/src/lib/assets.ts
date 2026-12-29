import type { SocialKey } from '@/types';

export const img = (p: string) => `/images/${p}`;

export const homeServiceImage: Record<string, string> = {
  'tam-ve-sinh': img('home/svc-bath.jpg'),
  'cat-tia-long': img('home/svc-trim.jpg'),
  'kham-suc-khoe': img('home/svc-health.jpg'),
  'spa-cham-soc': img('home/svc-spa.jpg'),
};

export const homeIcons = {
  bath: img('home/icons/bath.png'),
  trim: img('home/icons/trim.png'),
  health: img('home/icons/health.png'),
  spa: img('home/icons/spa.png'),
  buy: img('home/icons/buy.png'),
  shop: img('home/icons/shop.png'),
  comm: img('home/icons/comm.png'),
  ai: img('home/icons/ai.png'),
};

export const shopIcons: Record<string, string> = {
  food: img('shop/icons/food.png'),
  toys: img('shop/icons/toys.png'),
  bed: img('shop/icons/bed.png'),
  grooming: img('shop/icons/groom.png'),
  accessories: img('shop/icons/acc.png'),
  health: img('shop/icons/health.png'),
  promo: img('shop/icons/promo.png'),
};

export const socialIcons: { key: SocialKey; name: string; src: string }[] = [
  { key: 'facebook', name: 'Facebook', src: img('contact/s-fb.jpg') },
  { key: 'instagram', name: 'Instagram', src: img('contact/s-ig.jpg') },
  { key: 'tiktok', name: 'TikTok', src: img('contact/s-tt.jpg') },
  { key: 'youtube', name: 'YouTube', src: img('contact/s-yt.jpg') },
  { key: 'zalo', name: 'Zalo', src: img('contact/s-zalo.jpg') },
  { key: 'discord', name: 'Discord', src: img('contact/s-dc.jpg') },
];
