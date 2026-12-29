import axios from 'axios';

const TOKEN_KEY = 'dichvupet_token';

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? '/api', timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export function errorMessage(err: unknown, fallback = 'Có lỗi xảy ra, vui lòng thử lại') {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string; errors?: { message: string }[] } | undefined;
    return data?.errors?.[0]?.message ?? data?.message ?? (err.code === 'ERR_NETWORK' ? 'Không kết nối được máy chủ' : fallback);
  }
  return fallback;
}
