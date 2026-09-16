import { apiClient } from '../client';
import type { ApiResponse, AdminLoginActivity, NotificationLog } from '@/types';

const SCOPE = { _scope: 'admin' as const };

export const adminMiscApi = {
  loginActivity: (params: { page?: number; limit?: number; adminEmail?: string } = {}) =>
    apiClient
      .get<ApiResponse<AdminLoginActivity[]>>('/admin/login-activity', { params, ...SCOPE })
      .then((r) => r.data),

  notifications: () =>
    apiClient.get<ApiResponse<NotificationLog[]>>('/admin/notifications', SCOPE).then((r) => r.data),
};
