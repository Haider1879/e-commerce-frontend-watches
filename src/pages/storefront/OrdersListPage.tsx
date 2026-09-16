import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ordersApi } from '@/api/orders';
import type { Order } from '@/types';
import { formatDate, formatMoney } from '@/lib/format';
import { Spinner } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';

export function OrdersListPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    ordersApi.list().then((res) => setOrders(res.data));
  }, []);

  if (orders === null) return <Spinner className="min-h-[50vh]" />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl">Order History</h1>

      {orders.length === 0 ? (
        <div className="mt-10">
          <EmptyState title="No orders yet" subtitle="Your placed orders will show up here." />
          <div className="mt-6 text-center">
            <Link to="/products">
              <Button>Browse watches</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 divide-y divide-ink/10">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              className="flex items-center justify-between py-5 hover:bg-ink/[0.02]"
            >
              <div>
                <p className="font-medium">#{order.orderNumber}</p>
                <p className="text-sm text-ink/50">
                  {formatDate(order.createdAt)} · {order.items.length} item(s)
                </p>
              </div>
              <div className="flex items-center gap-4">
                <p className="text-sm">{formatMoney(order.totalAmount)}</p>
                <Badge value={order.status} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
