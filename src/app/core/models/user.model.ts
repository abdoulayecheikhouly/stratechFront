export type Role = 'ADMIN' | 'EDITOR' | 'SALES';

export interface CurrentUser {
  id: number;
  fullName: string;
  email: string;
  role: Role;
}

export interface AdminUser extends CurrentUser {
  enabled: boolean;
}

export const ROLE_LABELS: Record<Role, string> = {
  ADMIN: 'Administrateur',
  EDITOR: 'Éditeur',
  SALES: 'Commercial',
};
