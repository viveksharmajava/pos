'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SESSION_KEY } from '@/constants';
import type { PosSession } from '@/types/pos';

interface AuthState {
  session: PosSession | null;
  setSession: (session: PosSession | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
      logout: () => set({ session: null }),
    }),
    { name: SESSION_KEY },
  ),
);
