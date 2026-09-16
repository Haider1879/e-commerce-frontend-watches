import { apiClient } from './client';
import type { ApiResponse, CartSummary, Order } from '@/types';

export const ordersApi = {
  checkout: (addressId: number) =>
    apiClient
      .post<ApiResponse<{ order: Order; summary: CartSummary }>>(
        '/orders/checkout',
        { addressId },
        { _scope: 'customer' }
      )
      .then((r) => r.data),

  list: () => apiClient.get<ApiResponse<Order[]>>('/orders', { _scope: 'customer' }).then((r) => r.data),

  getById: (id: number) =>
    apiClient.get<ApiResponse<Order>>(`/orders/${id}`, { _scope: 'customer' }).then((r) => r.data),
};
