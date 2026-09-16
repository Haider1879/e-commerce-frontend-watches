import { useEffect, useState } from 'react';
import { returnsApi } from '@/api/returns';
import type { ReturnRequest } from '@/types';
import { formatDate, formatMoney } from '@/lib/format';
import { Spinner } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';

export function ReturnsPage() {
  const [returns, setReturns] = useState<ReturnRequest[] | null>(null);

  useEffect(() => {
    returnsApi.listMine().then((res) => setReturns(res.data));
  }, []);

  if (returns === null) return <Spinner className="min-h-[50vh]" />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl">My Returns</h1>

      {returns.length === 0 ? (
        <div className="mt-10">
          <EmptyState title="No return requests" subtitle="Returns you request will appear here." />
        </div>
      ) : (
        <div className="mt-8 divide-y divide-ink/10">
          {returns.map((r) => (
            <div key={r.id} className="flex items-center justify-between py-5">
              <div>
                <p className="font-medium">Order #{r.order?.orderNumber}</p>
                <p className="text-sm text-ink/50">{r.reason}</p>
                <p className="text-xs text-ink/40">Requested {formatDate(r.requestedAt)}</p>
              </div>
              <div className="flex items-center gap-4">
                {r.refundAmount && <p className="text-sm">{formatMoney(r.refundAmount)}</p>}
                <Badge value={r.status} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
