export const cn = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');

export const formatMoney = (n: number) => `${n.toLocaleString('vi-VN')}đ`;

export const formatCompact = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace('.0', '')}tr` : n >= 1000 ? `${(n / 1000).toFixed(1).replace('.0', '')}k` : String(n);

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' });

export const formatAge = (months: number) => (months >= 12 ? `${Math.floor(months / 12)} tuổi` : `${months} tháng tuổi`);

export const genderLabel = { male: 'Đực', female: 'Cái', unknown: 'Không xác định' } as const;

export function timeAgo(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return 'Vừa xong';
  if (s < 3600) return `${Math.floor(s / 60)} phút trước`;
  if (s < 86400) return `${Math.floor(s / 3600)} giờ trước`;
  return `${Math.floor(s / 86400)} ngày trước`;
}

export const todayISO = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
