import { adminSettingsApi } from '@/api/admin/settings';
import type { Coupon } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { SimpleCrudPage } from './SimpleCrudPage';

export function AdminCouponsPage() {
  return (
    <SimpleCrudPage<Coupon>
      title="Coupons"
      addLabel="Add coupon"
      columns={[
        { header: 'Code', accessor: (r) => r.code },
        { header: 'Discount %', accessor: (r) => `${r.discountPercent}%` },
        { header: 'Used / Limit', accessor: (r) => `${r.usedCount} / ${r.usageLimit}` },
        { header: 'One-time', accessor: (r) => (r.oneTimePerCustomer ? 'Yes' : 'No') },
        { header: 'Status', accessor: (r) => <Badge value={r.status} /> },
      ]}
      fields={[
        { name: 'code', label: 'Code', required: true },
        { name: 'discountPercent', label: 'Discount %', type: 'number', required: true },
        { name: 'usageLimit', label: 'Usage limit', type: 'number' },
        { name: 'oneTimePerCustomer', label: 'One-time per customer', type: 'checkbox' },
        {
          name: 'status',
          label: 'Status',
          type: 'select',
          options: [
            { value: 'active', label: 'Active' },
            { value: 'inactive', label: 'Inactive' },
          ],
        },
      ]}
      emptyForm={{ code: '', discountPercent: '', usageLimit: 100, oneTimePerCustomer: false, status: 'active' }}
      toPayload={(f) => ({
        ...f,
        discountPercent: Number(f.discountPercent),
        usageLimit: f.usageLimit ? Number(f.usageLimit) : undefined,
      })}
      api={{
        list: adminSettingsApi.listCoupons,
        create: adminSettingsApi.createCoupon,
        update: adminSettingsApi.updateCoupon,
        remove: adminSettingsApi.deleteCoupon,
      }}
    />
  );
}
