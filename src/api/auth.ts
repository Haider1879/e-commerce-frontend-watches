import { apiClient } from './client';
import type { ApiResponse, User, RegisterPayload, LoginPayload } from '@/types';

export const authApi = {
  register: (payload: RegisterPayload) =>
    apiClient
      .post<ApiResponse<{ user: Pick<User, 'id' | 'firstName' | 'lastName' | 'email'>; token: string }>>(
        '/auth/register',
        payload,
        { _scope: 'public' }
      )
      .then((r) => r.data),

  login: (payload: LoginPayload) =>
    apiClient
      .post<ApiResponse<{ user: Pick<User, 'id' | 'firstName' | 'lastName' | 'email'>; token: string }>>(
        '/auth/login',
        payload,
        { _scope: 'public' }
      )
      .then((r) => r.data),

  forgotPassword: (email: string) =>
    apiClient
      .post<ApiResponse<null>>('/auth/forgot-password', { email }, { _scope: 'public' })
      .then((r) => r.data),

  resetPassword: (token: string, newPassword: string) =>
    apiClient
      .post<ApiResponse<null>>('/auth/reset-password', { token, newPassword }, { _scope: 'public' })
      .then((r) => r.data),

  getMe: () => apiClient.get<ApiResponse<User>>('/auth/me', { _scope: 'customer' }).then((r) => r.data),

  updateProfile: (payload: Partial<Omit<User, 'id' | 'email' | 'createdAt'>>) =>
    apiClient.put<ApiResponse<User>>('/auth/me', payload, { _scope: 'customer' }).then((r) => r.data),

  updateEmail: (currentPassword: string, newEmail: string) =>
    apiClient
      .put<ApiResponse<{ email: string }>>('/auth/me/email', { currentPassword, newEmail }, { _scope: 'customer' })
      .then((r) => r.data),

  updatePassword: (currentPassword: string, newPassword: string) =>
    apiClient
      .put<ApiResponse<null>>('/auth/me/password', { currentPassword, newPassword }, { _scope: 'customer' })
      .then((r) => r.data),
};
