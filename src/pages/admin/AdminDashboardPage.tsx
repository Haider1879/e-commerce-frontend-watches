import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminOrdersApi } from '@/api/admin/orders';
import { adminCatalogApi } from '@/api/admin/catalog';
import { adminUsersApi } from '@/api/admin/users';
import type { Order, ProductVariant } from '@/types';
import { formatMoney } from '@/lib/format';
import { Spinner } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';

export function AdminDashboardPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [lowStock, setLowStock] = useState<(ProductVariant & { productName: string })[] | null>(null);
  const [userCount, setUserCount] = useState<number | null>(null);

  useEffect(() => {
    adminOrdersApi.list().then((res) => setOrders(res.data));
    adminCatalogApi.getLowStock().then((res) => setLowStock(res.data));
    adminUsersApi.list({ page: 1, limit: 1 }).then((res) => setUserCount(res.pagination?.total ?? null));
  }, []);

  if (!orders || !lowStock) return <Spinner className="min-h-[50vh]" />;

  const revenue = orders
    .filter((o) => o.status !== 'cancelled' && o.status !== 'refunded')
    .reduce((sum, o) => sum + Number(o.totalAmount), 0);
  const pendingOrders = orders.filter((o) => o.status === 'pending').length;

  const stats = [
    { label: 'Total orders', value: orders.length },
    { label: 'Revenue', value: formatMoney(revenue) },
    { label: 'Pending orders', value: pendingOrders },
    { label: 'Registered customers', value: userCount ?? '—' },
    { label: 'Low stock variants', value: lowStock.length },
  ];

  return (
    <div>
      <h1 className="font-serif text-3xl">Dashboard</h1>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="rounded-sm border border-ink/10 bg-white p-4">
            <p className="text-xs uppercase tracking-wider text-ink/40">{s.label}</p>
            <p className="mt-1 text-2xl font-serif">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-sm border border-ink/10 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-serif text-lg">Recent orders</p>
            <Link to="/admin/orders" className="text-xs text-gold hover:underline">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-ink/5 text-sm">
            {orders.slice(0, 6).map((o) => (
              <div key={o.id} className="flex items-center justify-between py-2">
                <span>#{o.orderNumber}</span>
                <div className="flex items-center gap-3">
                  <span>{formatMoney(o.totalAmount)}</span>
                  <Badge value={o.status} />
                </div>
              </div>
            ))}
            {orders.length === 0 && <p className="py-4 text-ink/40">No orders yet.</p>}
          </div>
        </div>

        <div className="rounded-sm border border-ink/10 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-serif text-lg">Low stock</p>
            <Link to="/admin/low-stock" className="text-xs text-gold hover:underline">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-ink/5 text-sm">
            {lowStock.slice(0, 6).map((v) => (
              <div key={v.id} className="flex items-center justify-between py-2">
                <span>{v.productName} ({v.sku})</span>
                <span className="text-amber-700">{v.stockQuantity} left</span>
              </div>
            ))}
            {lowStock.length === 0 && <p className="py-4 text-ink/40">Nothing running low.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
