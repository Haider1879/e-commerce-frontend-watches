import { apiClient } from '../client';
import type { ApiResponse, CronJob } from '@/types';

const SCOPE = { _scope: 'admin' as const };

export type CronJobPayload = {
  jobName: string;
  targetTable: string;
  retentionDays: number;
  isActive?: boolean;
};

export const adminCronApi = {
  list: () => apiClient.get<ApiResponse<CronJob[]>>('/admin/cron', SCOPE).then((r) => r.data),
  create: (payload: CronJobPayload) =>
    apiClient.post<ApiResponse<CronJob>>('/admin/cron', payload, SCOPE).then((r) => r.data),
  update: (id: number, payload: CronJobPayload) =>
    apiClient.put<ApiResponse<CronJob>>(`/admin/cron/${id}`, payload, SCOPE).then((r) => r.data),
  toggle: (id: number) =>
    apiClient.patch<ApiResponse<CronJob>>(`/admin/cron/${id}/toggle`, {}, SCOPE).then((r) => r.data),
  remove: (id: number) =>
    apiClient.delete<ApiResponse<null>>(`/admin/cron/${id}`, SCOPE).then((r) => r.data),
};
