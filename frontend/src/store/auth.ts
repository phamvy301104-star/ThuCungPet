import { create } from 'zustand';
import { authApi } from '@/services';
import { tokenStorage } from '@/services/api';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  ready: boolean;
  init: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  register: (body: { name: string; email: string; password: string; phone?: string }) => Promise<User>;
  loginGoogle: (credential: string, password?: string) => Promise<User>;
  setUser: (u: User) => void;
  logout: () => void;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  ready: false,
  init: async () => {
    if (!tokenStorage.get()) return set({ ready: true });
    try {
      set({ user: await authApi.me(), ready: true });
    } catch {
      tokenStorage.clear();
      set({ user: null, ready: true });
    }
  },
  login: async (email, password) => {
    const res = await authApi.login({ email, password });
    tokenStorage.set(res.token);
    set({ user: res.user });
    return res.user;
  },
  register: async (body) => {
    const res = await authApi.register(body);
    tokenStorage.set(res.token);
    set({ user: res.user });
    return res.user;
  },
  loginGoogle: async (credential, password) => {
    const res = await authApi.google({ credential, password });
    tokenStorage.set(res.token);
    set({ user: res.user });
    return res.user;
  },
  setUser: (user) => set({ user }),
  logout: () => {
    tokenStorage.clear();
    set({ user: null });
  },
}));
