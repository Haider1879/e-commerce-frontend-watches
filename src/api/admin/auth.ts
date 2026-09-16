import { apiClient } from '../client';
import type { ApiResponse, AdminUser } from '@/types';

export interface AdminLoginPayload {
  email: string;
  password: string;
}

export const adminAuthApi = {
  login: (payload: AdminLoginPayload) =>
    apiClient
      .post<ApiResponse<{ admin: AdminUser; token: string }>>('/admin/login', payload, { _scope: 'public' })
      .then((r) => r.data),

  logout: () =>
    apiClient.post<ApiResponse<null>>('/admin/logout', {}, { _scope: 'admin' }).then((r) => r.data),

  getMe: () => apiClient.get<ApiResponse<AdminUser>>('/admin/me', { _scope: 'admin' }).then((r) => r.data),
};
