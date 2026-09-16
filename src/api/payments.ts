import { apiClient } from './client';
import type { ApiResponse } from '@/types';

export const paymentsApi = {
  initiate: (paymentId: number) =>
    apiClient
      .post<ApiResponse<{ redirectUrl: string }>>(`/payments/${paymentId}/initiate`, {}, { _scope: 'customer' })
      .then((r) => r.data),
};
