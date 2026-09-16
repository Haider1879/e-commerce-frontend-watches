import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ordersApi } from '@/api/orders';
import { paymentsApi } from '@/api/payments';
import { returnsApi } from '@/api/returns';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import type { Order } from '@/types';
import { formatDate, formatMoney } from '@/lib/format';
import { Spinner } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Textarea';
import { EmptyState } from '@/components/ui/EmptyState';

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null | undefined>(undefined);
  const [returnModalItem, setReturnModalItem] = useState<number | null>(null);
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { push } = useToast();

  const load = () => {
    if (!id) return;
    ordersApi
      .getById(Number(id))
      .then((res) => setOrder(res.data))
      .catch(() => setOrder(null));
  };

  useEffect(load, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (order === undefined) return <Spinner className="min-h-[50vh]" />;
  if (order === null) return <EmptyState title="Order not found" />;

  const pendingPayment = order.payments?.find((p) => p.status === 'pending');

  const handlePay = async () => {
    if (!pendingPayment) return;
    try {
      const res = await paymentsApi.initiate(pendingPayment.id);
      window.location.href = res.data.redirectUrl;
    } catch (err) {
      push(normalizeError(err).message, 'error');
    }
  };

  const submitReturn = async () => {
    if (!returnModalItem || !reason.trim()) return;
    setIsSubmitting(true);
    try {
      await returnsApi.create(returnModalItem, reason);
      push('Return request submitted', 'success');
      setReturnModalItem(null);
      setReason('');
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl">Order #{order.orderNumber}</h1>
          <p className="mt-1 text-sm text-ink/50">Placed {formatDate(order.createdAt)}</p>
        </div>
        <Badge value={order.status} />
      </div>

      {pendingPayment && (
        <div className="mt-6 flex items-center justify-between rounded-sm border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm text-amber-800">Payment pending for this order.</p>
          <Button size="sm" onClick={handlePay}>
            Pay now
          </Button>
        </div>
      )}

      <div className="mt-8 divide-y divide-ink/10 rounded-sm border border-ink/10">
        {order.items.map((item) => (
          <div key={item.id} className="flex items-center gap-4 p-4">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-sm bg-neutral-100">
              {item.variant.primaryImageUrl && (
                <img src={item.variant.primaryImageUrl} alt="" className="h-full w-full object-cover" />
              )}
            </div>
            <div className="flex-1">
              <p>{item.variant.product?.name || item.variant.sku}</p>
              <p className="text-sm text-ink/50">
                Qty {item.quantity} · {formatMoney(item.unitPrice)} each
              </p>
            </div>
            <p className="text-sm">{formatMoney(item.subtotal)}</p>
            {order.status === 'delivered' && (
              <Button size="sm" variant="ghost" onClick={() => setReturnModalItem(item.id)}>
                Return
              </Button>
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="rounded-sm border border-ink/10 p-4 text-sm">
          <p className="mb-2 font-medium">Shipping to</p>
          <p className="text-ink/70">{order.shippingFullName}</p>
          <p className="text-ink/70">{order.shippingPhone}</p>
          <p className="text-ink/70">
            {order.shippingStreet}, {order.shippingCity}, {order.shippingCountry} {order.shippingPostalCode}
          </p>
        </div>
        <div className="rounded-sm border border-ink/10 p-4 text-sm">
          <p className="mb-2 font-medium">Total</p>
          <p className="text-2xl text-gold">{formatMoney(order.totalAmount)}</p>
        </div>
      </div>

      <Modal open={returnModalItem !== null} onClose={() => setReturnModalItem(null)} title="Request a return">
        <div className="space-y-4">
          <Textarea
            label="Reason"
            required
            rows={4}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Tell us what went wrong..."
          />
          <Button className="w-full" isLoading={isSubmitting} onClick={submitReturn}>
            Submit return request
          </Button>
        </div>
      </Modal>
    </div>
  );
}
