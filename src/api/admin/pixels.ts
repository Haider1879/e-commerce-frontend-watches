import { apiClient } from '../client';
import type { ApiResponse, MarketingPixel, PixelPlatform } from '@/types';

const SCOPE = { _scope: 'admin' as const };

export type PixelPayload = { platform: PixelPlatform; pixelId: string; isActive?: boolean };

export const adminPixelsApi = {
  list: () => apiClient.get<ApiResponse<MarketingPixel[]>>('/admin/pixels', SCOPE).then((r) => r.data),
  create: (payload: PixelPayload) =>
    apiClient.post<ApiResponse<MarketingPixel>>('/admin/pixels', payload, SCOPE).then((r) => r.data),
  update: (id: number, payload: Partial<PixelPayload>) =>
    apiClient.put<ApiResponse<MarketingPixel>>(`/admin/pixels/${id}`, payload, SCOPE).then((r) => r.data),
  toggle: (id: number) =>
    apiClient.patch<ApiResponse<MarketingPixel>>(`/admin/pixels/${id}/toggle`, {}, SCOPE).then((r) => r.data),
  remove: (id: number) =>
    apiClient.delete<ApiResponse<null>>(`/admin/pixels/${id}`, SCOPE).then((r) => r.data),
};
