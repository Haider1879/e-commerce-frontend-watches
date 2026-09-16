import { apiClient } from './client';
import type { ApiResponse, ReturnRequest } from '@/types';

export const returnsApi = {
  create: (orderItemId: number, reason: string) =>
    apiClient
      .post<ApiResponse<ReturnRequest>>('/returns', { orderItemId, reason }, { _scope: 'customer' })
      .then((r) => r.data),

  listMine: () =>
    apiClient.get<ApiResponse<ReturnRequest[]>>('/returns', { _scope: 'customer' }).then((r) => r.data),
};
