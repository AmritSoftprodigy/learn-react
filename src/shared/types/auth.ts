import type { UserRole } from './backend';
export type { UserRole } from './backend';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  client_id: string;
  is_active: boolean;
  is_verified: boolean;
}

export interface AuthState {
  token: string | null;
  user: AuthUser | null;
}
