import { useEffect, useState } from 'react';
import { adminSettingsApi } from '@/api/admin/settings';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import type { ActivityLog } from '@/types';
import { formatDateTime } from '@/lib/format';
import { DataTable } from '@/components/ui/DataTable';

export function AdminActivityLogPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { push } = useToast();

  const load = () => {
    setIsLoading(true);
    adminSettingsApi
      .getActivityLog({ page: 1, limit: 100 })
      .then((res) => setLogs(res.data))
      .finally(() => setIsLoading(false));
  };

  useEffect(load, []);

  const revert = async (id: number) => {
    if (!confirm('Revert this change? The entity will be restored to its previous state.')) return;
    try {
      await adminSettingsApi.revertActivity(id);
      push('Change reverted', 'success');
      load();
    } catch (err) {
      push(normalizeError(err).message, 'error');
    }
  };

  return (
    <div>
      <h1 className="mb-2 font-serif text-3xl">Activity & Trash</h1>
      <p className="mb-6 text-sm text-ink/50">
        Every create, update and delete an admin makes. Reversible changes can be restored below.
      </p>
      <DataTable
        columns={[
          { header: 'Admin', accessor: (r) => r.adminEmail },
          { header: 'Action', accessor: (r) => r.action },
          { header: 'Entity', accessor: (r) => `${r.entityType} #${r.entityId ?? ''}` },
          { header: 'Description', accessor: (r) => <span className="block max-w-xs truncate">{r.description}</span> },
          { header: 'When', accessor: (r) => formatDateTime(r.createdAt) },
          { header: 'Reverted', accessor: (r) => (r.isReverted ? 'Yes' : 'No') },
        ]}
        rows={logs}
        keyExtractor={(r) => r.id}
        isLoading={isLoading}
        actions={(row) =>
          row.canRestore && !row.isReverted && !row.isPermanentlyDeleted ? (
            <button onClick={() => revert(row.id)} className="text-gold hover:underline">
              Revert
            </button>
          ) : null
        }
      />
    </div>
  );
}
