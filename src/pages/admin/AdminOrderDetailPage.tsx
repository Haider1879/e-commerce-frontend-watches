import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { adminOrdersApi } from '@/api/admin/orders';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import type { Order, OrderStatus } from '@/types';
import { formatDate, formatMoney } from '@/lib/format';
import { Spinner } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { EmptyState } from '@/components/ui/EmptyState';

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

export function AdminOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null | undefined>(undefined);
  const [isUpdating, setIsUpdating] = useState(false);
  const { push } = useToast();

  const load = () => {
    if (!id) return;
    adminOrdersApi
      .getById(Number(id))
      .then((res) => setOrder(res.data))
      .catch(() => setOrder(null));
  };

  useEffect(load, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (order === undefined) return <Spinner className="min-h-[50vh]" />;
  if (order === null) return <EmptyState title="Order not found" />;

  const updateStatus = async (status: OrderStatus) => {
    setIsUpdating(true);
    try {
      await adminOrdersApi.updateStatus(order.id, status);
      push('Order status updated', 'success');
      load();
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl">Order #{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-ink/50">Placed {formatDate(order.createdAt)}</p>
        </div>
        <Badge value={order.status} />
      </div>

      <div className="mt-6 flex items-center gap-3 rounded-sm border border-ink/10 bg-white p-4">
        <span className="text-sm text-ink/60">Update status:</span>
        <Select
          value={order.status}
          disabled={isUpdating}
          onChange={(e) => updateStatus(e.target.value as OrderStatus)}
          className="w-56"
        >
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s.replace(/_/g, ' ')}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-6 divide-y divide-ink/10 rounded-sm border border-ink/10 bg-white">
        {order.items.map((item) => (
          <div key={item.id} className="flex items-center gap-4 p-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-sm bg-neutral-100">
              {item.variant.primaryImageUrl && (
                <img src={item.variant.primaryImageUrl} alt="" className="h-full w-full object-cover" />
              )}
            </div>
            <div className="flex-1">
              <p>{item.variant.sku}</p>
              <p className="text-sm text-ink/50">
                Qty {item.quantity} · {formatMoney(item.unitPrice)} each
              </p>
            </div>
            <p className="text-sm">{formatMoney(item.subtotal)}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="rounded-sm border border-ink/10 bg-white p-4 text-sm">
          <p className="mb-2 font-medium">Customer & shipping</p>
          <p className="text-ink/70">
            {order.user ? `${order.user.firstName} ${order.user.lastName} (${order.user.email})` : '—'}
          </p>
          <p className="text-ink/70">{order.shippingPhone}</p>
          <p className="text-ink/70">
            {order.shippingStreet}, {order.shippingCity}, {order.shippingCountry} {order.shippingPostalCode}
          </p>
        </div>
        <div className="rounded-sm border border-ink/10 bg-white p-4 text-sm">
          <p className="mb-2 font-medium">Payments</p>
          {order.payments?.length ? (
            order.payments.map((p) => (
              <div key={p.id} className="flex justify-between">
                <span>
                  {p.paymentMethod} · <Badge value={p.status} />
                </span>
                <span>{formatMoney(p.amount)}</span>
              </div>
            ))
          ) : (
            <p className="text-ink/40">No payment records</p>
          )}
          <p className="mt-3 text-lg text-gold">{formatMoney(order.totalAmount)}</p>
        </div>
      </div>
    </div>
  );
}
