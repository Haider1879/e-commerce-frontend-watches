import { apiClient } from './client';
import type { ApiResponse, CatalogFilters, Product, ProductListItem } from '@/types';

export const catalogApi = {
  list: (filters: CatalogFilters = {}) =>
    apiClient
      .get<ApiResponse<ProductListItem[]>>('/products', { params: filters, _scope: 'public' })
      .then((r) => r.data),

  getBySlug: (slug: string) =>
    apiClient.get<ApiResponse<Product>>(`/products/${slug}`, { _scope: 'public' }).then((r) => r.data),
};
