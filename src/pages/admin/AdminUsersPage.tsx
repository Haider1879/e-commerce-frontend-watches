import { useEffect, useState } from 'react';
import { adminUsersApi } from '@/api/admin/users';
import type { AdminUserListItem, Address, User } from '@/types';
import { formatDate } from '@/lib/format';
import { DataTable } from '@/components/ui/DataTable';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';

export function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<(User & { addresses: Address[] }) | null | undefined>(undefined);

  const load = (searchTerm = '') => {
    setIsLoading(true);
    adminUsersApi
      .list({ search: searchTerm, page: 1, limit: 50 })
      .then((res) => setUsers(res.data))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => load(), []);

  const openDetail = async (id: number) => {
    setDetail(undefined);
    try {
      const res = await adminUsersApi.getById(id);
      setDetail(res.data);
    } catch {
      setDetail(null);
    }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-3xl">Users</h1>
        <Input
          placeholder="Search name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && load(search)}
          className="w-64"
        />
      </div>

      <DataTable
        columns={[
          { header: 'Name', accessor: (r) => `${r.firstName} ${r.lastName}` },
          { header: 'Email', accessor: (r) => r.email },
          { header: 'Phone', accessor: (r) => r.phone || '—' },
          { header: 'Country', accessor: (r) => r.country || '—' },
          { header: 'Joined', accessor: (r) => formatDate(r.createdAt) },
        ]}
        rows={users}
        keyExtractor={(r) => r.id}
        isLoading={isLoading}
        actions={(row) => (
          <button onClick={() => openDetail(row.id)} className="text-ink/50 hover:text-ink">
            View
          </button>
        )}
      />

      <Modal open={detail !== undefined} onClose={() => setDetail(undefined)} title="Customer detail">
        {detail === undefined ? (
          <Spinner />
        ) : detail === null ? (
          <p className="text-sm text-red-600">Couldn't load this customer.</p>
        ) : (
          <div className="space-y-4 text-sm">
            <div>
              <p className="font-medium">{detail.firstName} {detail.lastName}</p>
              <p className="text-ink/60">{detail.email}</p>
              <p className="text-ink/60">{detail.phone}</p>
              <p className="text-ink/60">Joined {formatDate(detail.createdAt)}</p>
            </div>
            <div>
              <p className="mb-2 font-medium">Addresses</p>
              {detail.addresses.length === 0 ? (
                <p className="text-ink/40">No saved addresses</p>
              ) : (
                <div className="space-y-2">
                  {detail.addresses.map((a) => (
                    <p key={a.id} className="text-ink/60">
                      {a.street}, {a.city}, {a.country} {a.postalCode}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
