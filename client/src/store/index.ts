import { create } from 'zustand';
import type { User } from '../types';

interface AppState {
  currentUser: User;
  setCurrentUser: (user: User) => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentUser: {
    id: 'user1',
    name: '张三',
    role: 'employee',
  },
  setCurrentUser: (user: User) => set({ currentUser: user }),
}));
