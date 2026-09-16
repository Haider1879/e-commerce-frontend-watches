import { apiClient } from './client';
import type { ApiResponse, MarketingPixel } from '@/types';

export const trackingApi = {
  getActivePixels: () =>
    apiClient.get<ApiResponse<MarketingPixel[]>>('/tracking/pixels', { _scope: 'public' }).then((r) => r.data),
};
