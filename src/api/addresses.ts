import { apiClient } from './client';
import type { ApiResponse, Address } from '@/types';

export type AddressPayload = Omit<Address, 'id' | 'userId'>;

export const addressesApi = {
  list: () => apiClient.get<ApiResponse<Address[]>>('/addresses', { _scope: 'customer' }).then((r) => r.data),

  create: (payload: AddressPayload) =>
    apiClient.post<ApiResponse<Address>>('/addresses', payload, { _scope: 'customer' }).then((r) => r.data),

  update: (id: number, payload: Partial<AddressPayload>) =>
    apiClient.put<ApiResponse<Address>>(`/addresses/${id}`, payload, { _scope: 'customer' }).then((r) => r.data),

  remove: (id: number) =>
    apiClient.delete<ApiResponse<null>>(`/addresses/${id}`, { _scope: 'customer' }).then((r) => r.data),
};
