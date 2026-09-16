import { adminCronApi } from '@/api/admin/cron';
import type { CronJob } from '@/types';
import { Badge } from '@/components/ui/Badge';
import { formatDateTime } from '@/lib/format';
import { SimpleCrudPage } from './SimpleCrudPage';

export function AdminCronPage() {
  return (
    <SimpleCrudPage<CronJob>
      title="Cron Jobs"
      addLabel="Add job"
      columns={[
        { header: 'Job name', accessor: (r) => r.jobName },
        { header: 'Target table', accessor: (r) => r.targetTable },
        { header: 'Retention (days)', accessor: (r) => r.retentionDays },
        { header: 'Last run', accessor: (r) => formatDateTime(r.lastRunAt) },
        { header: 'Status', accessor: (r) => <Badge value={r.isActive ? 'active' : 'inactive'} /> },
      ]}
      fields={[
        { name: 'jobName', label: 'Job name', required: true },
        { name: 'targetTable', label: 'Target table', required: true },
        { name: 'retentionDays', label: 'Retention days', type: 'number', required: true },
        { name: 'isActive', label: 'Active', type: 'checkbox' },
      ]}
      emptyForm={{ jobName: '', targetTable: '', retentionDays: 30, isActive: true }}
      toPayload={(f) => ({ ...f, retentionDays: Number(f.retentionDays) })}
      api={{
        list: adminCronApi.list,
        create: adminCronApi.create,
        update: adminCronApi.update,
        remove: adminCronApi.remove,
      }}
      extraActions={(row, reload) => (
        <button
          className="text-ink/50 hover:text-ink"
          onClick={async () => {
            await adminCronApi.toggle(row.id);
            reload();
          }}
        >
          Toggle
        </button>
      )}
    />
  );
}
