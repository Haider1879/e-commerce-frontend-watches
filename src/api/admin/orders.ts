import { apiClient } from '../client';
import type { ApiResponse, Order, OrderStatus, ReturnRequest } from '@/types';

const SCOPE = { _scope: 'admin' as const };

export const adminOrdersApi = {
  list: () => apiClient.get<ApiResponse<Order[]>>('/admin/orders', SCOPE).then((r) => r.data),
  getById: (id: number) =>
    apiClient.get<ApiResponse<Order>>(`/admin/orders/${id}`, SCOPE).then((r) => r.data),
  updateStatus: (id: number, status: OrderStatus) =>
    apiClient.put<ApiResponse<Order>>(`/admin/orders/${id}/status`, { status }, SCOPE).then((r) => r.data),

  // Returns (nested under /admin/orders/returns)
  listReturns: () =>
    apiClient.get<ApiResponse<ReturnRequest[]>>('/admin/orders/returns/all', SCOPE).then((r) => r.data),
  approveReturn: (id: number) =>
    apiClient.put<ApiResponse<ReturnRequest>>(`/admin/orders/returns/${id}/approve`, {}, SCOPE).then((r) => r.data),
  rejectReturn: (id: number) =>
    apiClient.put<ApiResponse<ReturnRequest>>(`/admin/orders/returns/${id}/reject`, {}, SCOPE).then((r) => r.data),
  markReturned: (id: number) =>
    apiClient
      .put<ApiResponse<null>>(`/admin/orders/returns/${id}/mark-returned`, {}, SCOPE)
      .then((r) => r.data),
  processRefund: (id: number, refundAmount: number) =>
    apiClient
      .post<ApiResponse<ReturnRequest>>(`/admin/orders/returns/${id}/refund`, { refundAmount }, SCOPE)
      .then((r) => r.data),
};
