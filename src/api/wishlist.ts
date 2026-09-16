import { apiClient } from './client';
import type { ApiResponse, Wishlist, WishlistItem } from '@/types';

export const wishlistApi = {
  get: () => apiClient.get<ApiResponse<Wishlist>>('/wishlist', { _scope: 'customer' }).then((r) => r.data),

  addItem: (variantId: number) =>
    apiClient
      .post<ApiResponse<WishlistItem>>('/wishlist/items', { variantId }, { _scope: 'customer' })
      .then((r) => r.data),

  removeItem: (itemId: number) =>
    apiClient.delete<ApiResponse<null>>(`/wishlist/items/${itemId}`, { _scope: 'customer' }).then((r) => r.data),
};
