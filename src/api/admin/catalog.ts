import { apiClient } from '../client';
import type {
  ApiResponse,
  Brand,
  Collection,
  Product,
  ProductVariant,
  InventoryUnit,
} from '@/types';

const SCOPE = { _scope: 'admin' as const };

export type BrandPayload = { name: string; slug: string; logoUrl?: string };
export type CollectionPayload = { brandId: number; name: string; slug: string; description?: string };
export type ProductPayload = {
  collectionId: number;
  name: string;
  slug: string;
  movementType?: string;
  description?: string;
};
export type VariantPayload = {
  productId: number;
  sku: string;
  referenceNumber?: string;
  price: number;
  currency?: string;
  stockQuantity?: number;
  lowStockThreshold?: number;
  caseSize?: string;
  caseMaterial?: string;
  dialColor?: string;
  imageUrls?: string[];
  primaryImageUrl?: string;
  isActive?: boolean;
  movementSpecs?: Record<string, unknown>;
  caseSpecs?: Record<string, unknown>;
  strapSpecs?: Record<string, unknown>;
  dialSpecs?: Record<string, unknown>;
};

export const adminCatalogApi = {
  // Brands
  listBrands: () => apiClient.get<ApiResponse<Brand[]>>('/admin/catalog/brands', SCOPE).then((r) => r.data),
  getBrand: (id: number) =>
    apiClient.get<ApiResponse<Brand>>(`/admin/catalog/brands/${id}`, SCOPE).then((r) => r.data),
  createBrand: (payload: BrandPayload) =>
    apiClient.post<ApiResponse<Brand>>('/admin/catalog/brands', payload, SCOPE).then((r) => r.data),
  updateBrand: (id: number, payload: Partial<BrandPayload>) =>
    apiClient.put<ApiResponse<Brand>>(`/admin/catalog/brands/${id}`, payload, SCOPE).then((r) => r.data),
  deleteBrand: (id: number) =>
    apiClient.delete<ApiResponse<null>>(`/admin/catalog/brands/${id}`, SCOPE).then((r) => r.data),

  // Collections
  listCollections: () =>
    apiClient.get<ApiResponse<Collection[]>>('/admin/catalog/collections', SCOPE).then((r) => r.data),
  getCollection: (id: number) =>
    apiClient.get<ApiResponse<Collection>>(`/admin/catalog/collections/${id}`, SCOPE).then((r) => r.data),
  createCollection: (payload: CollectionPayload) =>
    apiClient.post<ApiResponse<Collection>>('/admin/catalog/collections', payload, SCOPE).then((r) => r.data),
  updateCollection: (id: number, payload: Partial<CollectionPayload>) =>
    apiClient
      .put<ApiResponse<Collection>>(`/admin/catalog/collections/${id}`, payload, SCOPE)
      .then((r) => r.data),
  deleteCollection: (id: number) =>
    apiClient.delete<ApiResponse<null>>(`/admin/catalog/collections/${id}`, SCOPE).then((r) => r.data),

  // Products
  listProducts: () =>
    apiClient.get<ApiResponse<Product[]>>('/admin/catalog/products', SCOPE).then((r) => r.data),
  getProduct: (id: number) =>
    apiClient.get<ApiResponse<Product>>(`/admin/catalog/products/${id}`, SCOPE).then((r) => r.data),
  createProduct: (payload: ProductPayload) =>
    apiClient.post<ApiResponse<Product>>('/admin/catalog/products', payload, SCOPE).then((r) => r.data),
  updateProduct: (id: number, payload: Partial<ProductPayload>) =>
    apiClient.put<ApiResponse<Product>>(`/admin/catalog/products/${id}`, payload, SCOPE).then((r) => r.data),
  deleteProduct: (id: number) =>
    apiClient.delete<ApiResponse<null>>(`/admin/catalog/products/${id}`, SCOPE).then((r) => r.data),

  // Variants
  listVariants: () =>
    apiClient.get<ApiResponse<ProductVariant[]>>('/admin/catalog/variants', SCOPE).then((r) => r.data),
  getVariant: (id: number) =>
    apiClient.get<ApiResponse<ProductVariant>>(`/admin/catalog/variants/${id}`, SCOPE).then((r) => r.data),
  createVariant: (payload: VariantPayload) =>
    apiClient.post<ApiResponse<ProductVariant>>('/admin/catalog/variants', payload, SCOPE).then((r) => r.data),
  updateVariant: (id: number, payload: Partial<VariantPayload>) =>
    apiClient
      .put<ApiResponse<ProductVariant>>(`/admin/catalog/variants/${id}`, payload, SCOPE)
      .then((r) => r.data),
  deleteVariant: (id: number) =>
    apiClient.delete<ApiResponse<null>>(`/admin/catalog/variants/${id}`, SCOPE).then((r) => r.data),

  // Specifications (stored directly on the variant row)
  upsertSpecification: (payload: {
    variantId: number;
    movementSpecs?: Record<string, unknown>;
    caseSpecs?: Record<string, unknown>;
    strapSpecs?: Record<string, unknown>;
    dialSpecs?: Record<string, unknown>;
  }) =>
    apiClient
      .post<ApiResponse<ProductVariant>>('/admin/catalog/specifications', payload, SCOPE)
      .then((r) => r.data),
  getSpecification: (variantId: number) =>
    apiClient
      .get<ApiResponse<Pick<ProductVariant, 'id' | 'sku' | 'movementSpecs' | 'caseSpecs' | 'strapSpecs' | 'dialSpecs'>>>(
        `/admin/catalog/specifications/${variantId}`,
        SCOPE
      )
      .then((r) => r.data),

  // Inventory units
  receiveInventoryUnits: (variantId: number, serialNumbers: string[]) =>
    apiClient
      .post<ApiResponse<InventoryUnit[]>>('/admin/catalog/inventory-units', { variantId, serialNumbers }, SCOPE)
      .then((r) => r.data),
  getUnitBySerial: (serialNumber: string) =>
    apiClient
      .get<ApiResponse<InventoryUnit>>(`/admin/catalog/inventory-units/serial/${serialNumber}`, SCOPE)
      .then((r) => r.data),
  getUnitsByVariant: (variantId: number) =>
    apiClient
      .get<ApiResponse<InventoryUnit[]>>(`/admin/catalog/inventory-units/variant/${variantId}`, SCOPE)
      .then((r) => r.data),

  // Low stock
  getLowStock: () =>
    apiClient
      .get<ApiResponse<(ProductVariant & { productName: string })[]>>('/admin/catalog/low-stock', SCOPE)
      .then((r) => r.data),
};
