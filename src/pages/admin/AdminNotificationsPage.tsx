import { useEffect, useState } from 'react';
import { adminMiscApi } from '@/api/admin/misc';
import type { NotificationLog } from '@/types';
import { formatDateTime } from '@/lib/format';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';

export function AdminNotificationsPage() {
  const [logs, setLogs] = useState<NotificationLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    adminMiscApi
      .notifications()
      .then((res) => setLogs(res.data))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      <h1 className="mb-6 font-serif text-3xl">Notification Log</h1>
      <DataTable
        columns={[
          { header: 'Type', accessor: (r) => r.type.replace(/_/g, ' ') },
          { header: 'Channel', accessor: (r) => r.channel },
          { header: 'Recipient', accessor: (r) => r.recipient },
          { header: 'Status', accessor: (r) => <Badge value={r.status} /> },
          { header: 'Sent', accessor: (r) => formatDateTime(r.sentAt) },
        ]}
        rows={logs}
        keyExtractor={(r) => r.id}
        isLoading={isLoading}
      />
    </div>
  );
}
