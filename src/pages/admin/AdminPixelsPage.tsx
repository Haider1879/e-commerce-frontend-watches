import { adminPixelsApi } from '@/api/admin/pixels';
import type { MarketingPixel } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { SimpleCrudPage } from './SimpleCrudPage';

export function AdminPixelsPage() {
  return (
    <SimpleCrudPage<MarketingPixel>
      title="Tracking Pixels"
      addLabel="Add pixel"
      columns={[
        { header: 'Platform', accessor: (r) => r.platform },
        { header: 'Pixel ID', accessor: (r) => r.pixelId },
        { header: 'Status', accessor: (r) => <Badge value={r.isActive ? 'active' : 'inactive'} /> },
      ]}
      fields={[
        {
          name: 'platform',
          label: 'Platform',
          type: 'select',
          required: true,
          options: [
            { value: 'tiktok', label: 'TikTok' },
            { value: 'google_analytics', label: 'Google Analytics' },
          ],
        },
        { name: 'pixelId', label: 'Pixel ID', required: true },
        { name: 'isActive', label: 'Active', type: 'checkbox' },
      ]}
      emptyForm={{ platform: '', pixelId: '', isActive: true }}
      api={{
        list: adminPixelsApi.list,
        create: adminPixelsApi.create,
        update: adminPixelsApi.update,
        remove: adminPixelsApi.remove,
      }}
      extraActions={(row, reload) => (
        <button
          className="text-ink/50 hover:text-ink"
          onClick={async () => {
            await adminPixelsApi.toggle(row.id);
            reload();
          }}
        >
          Toggle
        </button>
      )}
    />
  );
}
