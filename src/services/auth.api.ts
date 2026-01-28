import type { User } from '../types';
import { mockUsers } from './mockData';
import { STORAGE_KEYS } from './storage';

export const authAPI = {
  login: (username: string, password: string): User | null => {
    const user = mockUsers.find(
      u => u.username === username && u.password === password
    );
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
      return user;
    }
    return null;
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },

  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (userStr) {
      const user = JSON.parse(userStr);
      return { ...user, createdAt: new Date(user.createdAt) };
    }
    return null;
  },

  hasPermission: (role: string, action: 'create' | 'read' | 'update' | 'delete'): boolean => {
    const permissions: Record<string, string[]> = {
      admin: ['create', 'read', 'update', 'delete'],
      manager: ['create', 'read', 'update', 'delete'],
      staff: ['read', 'update'],
      viewer: ['read'],
    };
    return permissions[role]?.includes(action) ?? false;
  },
};
