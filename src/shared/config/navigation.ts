import type { UserRole } from '../types/auth';

export interface NavigationItem {
  label: string;
  path: string;
  roles: UserRole[];
}

export const navigationItems: NavigationItem[] = [
  { label: 'Owner Dashboard', path: '/owner', roles: ['owner'] },
  { label: 'Owner Client Manager', path: '/owner/clients', roles: ['owner'] },
  { label: 'Client Dashboard', path: '/client', roles: ['admin'] },
  { label: 'Workspace', path: '/workspace', roles: ['member'] },
  { label: 'Documents', path: '/documents', roles: ['admin', 'member'] },
  { label: 'Chat', path: '/chat', roles: ['admin', 'member'] },
  { label: 'Settings', path: '/settings', roles: ['owner', 'admin', 'member'] },
];
