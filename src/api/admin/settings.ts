import { apiClient } from '../client';
import type {
  ApiResponse,
  Coupon,
  CouponStatus,
  DeliveryFeeRule,
  SiteSettingsMap,
  PoliciesMap,
  PolicyType,
  ActivityLog,
  AdminUser,
} from '@/types';

const SCOPE = { _scope: 'admin' as const };

export type CouponPayload = {
  code: string;
  discountPercent: number;
  usageLimit?: number;
  oneTimePerCustomer?: boolean;
  status?: CouponStatus;
};

export type DeliveryFeeRulePayload = { minAmount: number; maxAmount: number; fee: number };

export const adminSettingsApi = {
  // Coupons
  listCoupons: () => apiClient.get<ApiResponse<Coupon[]>>('/admin/coupons', SCOPE).then((r) => r.data),
  createCoupon: (payload: CouponPayload) =>
    apiClient.post<ApiResponse<Coupon>>('/admin/coupons', payload, SCOPE).then((r) => r.data),
  updateCoupon: (id: number, payload: Partial<CouponPayload>) =>
    apiClient.put<ApiResponse<Coupon>>(`/admin/coupons/${id}`, payload, SCOPE).then((r) => r.data),
  deleteCoupon: (id: number) =>
    apiClient.delete<ApiResponse<null>>(`/admin/coupons/${id}`, SCOPE).then((r) => r.data),

  // Delivery fee (whole rule set saved together)
  getDeliveryFeeRules: () =>
    apiClient.get<ApiResponse<DeliveryFeeRule[]>>('/admin/delivery-fee', SCOPE).then((r) => r.data),
  saveDeliveryFeeRules: (rules: DeliveryFeeRulePayload[]) =>
    apiClient
      .put<ApiResponse<DeliveryFeeRule[]>>('/admin/delivery-fee', { rules }, SCOPE)
      .then((r) => r.data),
  deleteDeliveryFeeRule: (id: number) =>
    apiClient.delete<ApiResponse<null>>(`/admin/delivery-fee/${id}`, SCOPE).then((r) => r.data),

  // Site settings (key/value blocks: about, contact, social_links, section_visibility, receipt)
  getAllSettings: () =>
    apiClient.get<ApiResponse<SiteSettingsMap>>('/admin/settings', SCOPE).then((r) => r.data),
  getSetting: (key: string) =>
    apiClient.get<ApiResponse<unknown>>(`/admin/settings/${key}`, SCOPE).then((r) => r.data),
  upsertSetting: (key: string, value: Record<string, unknown>) =>
    apiClient.put<ApiResponse<unknown>>(`/admin/settings/${key}`, { value }, SCOPE).then((r) => r.data),

  // Policies
  getAllPolicies: () => apiClient.get<ApiResponse<PoliciesMap>>('/admin/policies', SCOPE).then((r) => r.data),
  upsertPolicy: (type: PolicyType, content: string) =>
    apiClient
      .put<ApiResponse<{ type: PolicyType; content: string }>>(`/admin/policies/${type}`, { content }, SCOPE)
      .then((r) => r.data),

  // Activity log / trash
  getActivityLog: (params: { page?: number; limit?: number; adminEmail?: string } = {}) =>
    apiClient
      .get<ApiResponse<ActivityLog[]>>('/admin/activity-log', { params, ...SCOPE })
      .then((r) => r.data),
  revertActivity: (id: number) =>
    apiClient.put<ApiResponse<ActivityLog>>(`/admin/activity-log/${id}/revert`, {}, SCOPE).then((r) => r.data),

  // Backup & restore (super_admin only)
  exportBackup: () =>
    apiClient
      .get<{ success: boolean; generatedAt: string; note: string; data: Record<string, unknown[]> }>(
        '/admin/backup',
        SCOPE
      )
      .then((r) => r.data),
  restoreBackup: (data: Record<string, unknown[]>) =>
    apiClient.post<ApiResponse<null>>('/admin/backup/restore', { data }, SCOPE).then((r) => r.data),

  // Own account credentials
  updateAccount: (payload: { currentPassword: string; newEmail?: string; newPassword?: string }) =>
    apiClient.put<ApiResponse<AdminUser>>('/admin/account', payload, SCOPE).then((r) => r.data),
};
