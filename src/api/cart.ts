import { apiClient } from './client';
import type { ApiResponse, Cart, CartItem } from '@/types';

export const cartApi = {
  get: () => apiClient.get<ApiResponse<Cart>>('/cart', { _scope: 'customer' }).then((r) => r.data),

  addItem: (variantId: number, quantity: number) =>
    apiClient
      .post<ApiResponse<CartItem>>('/cart/items', { variantId, quantity }, { _scope: 'customer' })
      .then((r) => r.data),

  updateItem: (itemId: number, quantity: number) =>
    apiClient
      .put<ApiResponse<CartItem>>(`/cart/items/${itemId}`, { quantity }, { _scope: 'customer' })
      .then((r) => r.data),

  removeItem: (itemId: number) =>
    apiClient.delete<ApiResponse<null>>(`/cart/items/${itemId}`, { _scope: 'customer' }).then((r) => r.data),
};
