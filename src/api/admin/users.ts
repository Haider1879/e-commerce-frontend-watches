import { apiClient } from '../client';
import type { ApiResponse, AdminUserListItem, LoginAttempt, User, Address } from '@/types';

const SCOPE = { _scope: 'admin' as const };

export const adminUsersApi = {
  list: (params: { page?: number; limit?: number; search?: string } = {}) =>
    apiClient
      .get<ApiResponse<AdminUserListItem[]>>('/admin/users', { params, ...SCOPE })
      .then((r) => r.data),

  getById: (id: number) =>
    apiClient
      .get<ApiResponse<Omit<User, never> & { addresses: Address[] }>>(`/admin/users/${id}`, SCOPE)
      .then((r) => r.data),

  loginAttempts: (
    params: { page?: number; limit?: number; ipAddress?: string; status?: string; userId?: number } = {}
  ) =>
    apiClient
      .get<ApiResponse<LoginAttempt[]>>('/admin/users/login-attempts', { params, ...SCOPE })
      .then((r) => r.data),
};
