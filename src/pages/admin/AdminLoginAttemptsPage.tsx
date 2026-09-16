import { useEffect, useState } from 'react';
import { adminUsersApi } from '@/api/admin/users';
import type { LoginAttempt } from '@/types';
import { formatDateTime } from '@/lib/format';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';

export function AdminLoginAttemptsPage() {
  const [attempts, setAttempts] = useState<LoginAttempt[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    adminUsersApi
      .loginAttempts({ page: 1, limit: 100 })
      .then((res) => setAttempts(res.data))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      <h1 className="mb-6 font-serif text-3xl">Login Attempts</h1>
      <DataTable
        columns={[
          { header: 'User ID', accessor: (r) => r.userId ?? '—' },
          { header: 'IP address', accessor: (r) => r.ipAddress },
          { header: 'Device', accessor: (r) => r.deviceInfo || '—' },
          { header: 'Status', accessor: (r) => <Badge value={r.status} /> },
          { header: 'When', accessor: (r) => formatDateTime(r.attemptedAt) },
        ]}
        rows={attempts}
        keyExtractor={(r) => r.id}
        isLoading={isLoading}
      />
    </div>
  );
}
