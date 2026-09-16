import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminOrdersApi } from '@/api/admin/orders';
import type { Order, OrderStatus } from '@/types';
import { formatDate, formatMoney } from '@/lib/format';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';

const statuses: OrderStatus[] = [
  'pending',
  'paid',
  'shipped',
  'delivered',
  'cancelled',
  'return_requested',
  'returned',
  'refunded',
];

export function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    adminOrdersApi
      .list()
      .then((res) => setOrders(res.data))
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = filter ? orders.filter((o) => o.status === filter) : orders;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-serif text-3xl">Orders</h1>
        <Select value={filter} onChange={(e) => setFilter(e.target.value)} className="w-48">
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
        </Select>
      </div>

      <DataTable
        columns={[
          { header: 'Order #', accessor: (r) => r.orderNumber },
          { header: 'Customer', accessor: (r) => (r.user ? `${r.user.firstName} ${r.user.lastName}` : '—') },
          { header: 'Placed', accessor: (r) => formatDate(r.createdAt) },
          { header: 'Total', accessor: (r) => formatMoney(r.totalAmount) },
          { header: 'Status', accessor: (r) => <Badge value={r.status} /> },
        ]}
        rows={filtered}
        keyExtractor={(r) => r.id}
        isLoading={isLoading}
        actions={(row) => (
          <Link to={`/admin/orders/${row.id}`} className="text-ink/50 hover:text-ink">
            View
          </Link>
        )}
      />
    </div>
  );
}
