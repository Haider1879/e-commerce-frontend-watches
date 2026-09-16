import { useEffect, useState } from 'react';
import { adminOrdersApi } from '@/api/admin/orders';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import type { ReturnRequest } from '@/types';
import { formatDate, formatMoney } from '@/lib/format';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export function AdminReturnsPage() {
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refundModal, setRefundModal] = useState<ReturnRequest | null>(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { push } = useToast();

  const load = () => {
    setIsLoading(true);
    adminOrdersApi
      .listReturns()
      .then((res) => setReturns(res.data))
      .finally(() => setIsLoading(false));
  };

  useEffect(load, []);

  const act = async (fn: () => Promise<unknown>, successMsg: string) => {
    try {
      await fn();
      push(successMsg, 'success');
      load();
    } catch (err) {
      push(normalizeError(err).message, 'error');
    }
  };

  const submitRefund = async () => {
    if (!refundModal || !refundAmount) return;
    setIsSubmitting(true);
    try {
      await adminOrdersApi.processRefund(refundModal.id, Number(refundAmount));
      push('Refund processed', 'success');
      setRefundModal(null);
      setRefundAmount('');
      load();
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="mb-6 font-serif text-3xl">Returns</h1>
      <DataTable
        columns={[
          { header: 'Order #', accessor: (r) => r.order?.orderNumber || r.orderId },
          { header: 'SKU', accessor: (r) => r.orderItem?.variant?.sku || '—' },
          { header: 'Reason', accessor: (r) => <span className="max-w-[220px] truncate block">{r.reason}</span> },
          { header: 'Requested', accessor: (r) => formatDate(r.requestedAt) },
          { header: 'Status', accessor: (r) => <Badge value={r.status} /> },
        ]}
        rows={returns}
        keyExtractor={(r) => r.id}
        isLoading={isLoading}
        actions={(row) => (
          <div className="flex justify-end gap-3 text-xs">
            {row.status === 'requested' && (
              <>
                <button className="text-emerald-700 hover:underline" onClick={() => act(() => adminOrdersApi.approveReturn(row.id), 'Return approved')}>
                  Approve
                </button>
                <button className="text-red-600 hover:underline" onClick={() => act(() => adminOrdersApi.rejectReturn(row.id), 'Return rejected')}>
                  Reject
                </button>
              </>
            )}
            {row.status === 'approved' && (
              <button
                className="text-ink/60 hover:underline"
                onClick={() => act(() => adminOrdersApi.markReturned(row.id), 'Marked as returned, stock restored')}
              >
                Mark returned
              </button>
            )}
            {(row.status === 'approved') && (
              <button className="text-gold hover:underline" onClick={() => setRefundModal(row)}>
                Refund
              </button>
            )}
          </div>
        )}
      />

      <Modal open={!!refundModal} onClose={() => setRefundModal(null)} title="Process refund">
        <div className="space-y-3">
          <Input
            label="Refund amount"
            type="number"
            value={refundAmount}
            onChange={(e) => setRefundAmount(e.target.value)}
            placeholder={refundModal ? formatMoney(refundModal.orderItem?.subtotal || 0) : ''}
          />
          <Button className="w-full" isLoading={isSubmitting} onClick={submitRefund}>
            Confirm refund
          </Button>
        </div>
      </Modal>
    </div>
  );
}
