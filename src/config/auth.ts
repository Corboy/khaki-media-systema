import type { User, UserRole, Module } from '../types';

// ─── Mock Users for Development ────────────────────────────────────────────────
export const MOCK_USERS: Record<string, User> = {
  'boss@khaki.com': {
    id: '1',
    email: 'boss@khaki.com',
    full_name: 'Khaki Boss',
    role: 'BOSS',
    assigned_modules: ['STUDIO', 'TIMBER', 'TRANSPORT', 'REPORTS', 'SETTINGS'],
  },
  'studio@khaki.com': {
    id: '2',
    email: 'studio@khaki.com',
    full_name: 'Studio Manager',
    role: 'MANAGER',
    assigned_modules: ['STUDIO'],
  },
  'timber@khaki.com': {
    id: '3',
    email: 'timber@khaki.com',
    full_name: 'Timber Staff',
    role: 'STAFF',
    assigned_modules: ['TIMBER'],
  },
  'driver@khaki.com': {
    id: '4',
    email: 'driver@khaki.com',
    full_name: 'Transport Staff',
    role: 'STAFF',
    assigned_modules: ['TRANSPORT'],
  },
  'admin@khaki.com': {
    id: '0',
    email: 'admin@khaki.com',
    full_name: 'Super Admin',
    role: 'SUPER_ADMIN',
    assigned_modules: ['STUDIO', 'TIMBER', 'TRANSPORT', 'REPORTS', 'SETTINGS'],
  },
};

export const MOCK_PASSWORD = 'khaki2024';

// ─── RBAC Helpers ──────────────────────────────────────────────────────────────
export function canAccessModule(user: User | null, module: Module): boolean {
  if (!user) return false;
  if (user.role === 'SUPER_ADMIN' || user.role === 'BOSS') return true;
  return user.assigned_modules.includes(module);
}

export function hasRole(user: User | null, roles: UserRole[]): boolean {
  if (!user) return false;
  return roles.includes(user.role);
}

export function isSuperAdmin(user: User | null): boolean {
  return user?.role === 'SUPER_ADMIN';
}
