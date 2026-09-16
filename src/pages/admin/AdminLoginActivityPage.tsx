import { useEffect, useState } from 'react';
import { adminMiscApi } from '@/api/admin/misc';
import type { AdminLoginActivity } from '@/types';
import { formatDateTime } from '@/lib/format';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';

export function AdminLoginActivityPage() {
  const [logs, setLogs] = useState<AdminLoginActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    adminMiscApi
      .loginActivity({ page: 1, limit: 100 })
      .then((res) => setLogs(res.data))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      <h1 className="mb-6 font-serif text-3xl">Admin Login Activity</h1>
      <DataTable
        columns={[
          { header: 'Admin', accessor: (r) => r.adminEmail },
          { header: 'IP', accessor: (r) => r.ipAddress || '—' },
          { header: 'Device', accessor: (r) => [r.browser, r.os, r.device].filter(Boolean).join(' · ') || '—' },
          { header: 'Status', accessor: (r) => <Badge value={r.status} /> },
          { header: 'Login', accessor: (r) => formatDateTime(r.loginAt) },
          { header: 'Logout', accessor: (r) => formatDateTime(r.logoutAt) },
        ]}
        rows={logs}
        keyExtractor={(r) => r.id}
        isLoading={isLoading}
      />
    </div>
  );
}
