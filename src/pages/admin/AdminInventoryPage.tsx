import { useEffect, useState } from 'react';
import { adminCatalogApi } from '@/api/admin/catalog';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import type { InventoryUnit, ProductVariant } from '@/types';
import { formatDate } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { DataTable } from '@/components/ui/DataTable';
import { Badge } from '@/components/ui/Badge';

export function AdminInventoryPage() {
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [variantId, setVariantId] = useState('');
  const [serialsText, setSerialsText] = useState('');
  const [isReceiving, setIsReceiving] = useState(false);

  const [lookupSerial, setLookupSerial] = useState('');
  const [lookupResult, setLookupResult] = useState<InventoryUnit | null | undefined>(undefined);

  const [viewVariantId, setViewVariantId] = useState('');
  const [units, setUnits] = useState<InventoryUnit[] | null>(null);
  const [isLoadingUnits, setIsLoadingUnits] = useState(false);

  const { push } = useToast();

  useEffect(() => {
    adminCatalogApi.listVariants().then((res) => setVariants(res.data));
  }, []);

  const receive = async () => {
    const serials = serialsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!variantId || serials.length === 0) {
      push('Choose a variant and enter at least one serial number', 'error');
      return;
    }
    setIsReceiving(true);
    try {
      await adminCatalogApi.receiveInventoryUnits(Number(variantId), serials);
      push(`Received ${serials.length} unit(s)`, 'success');
      setSerialsText('');
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsReceiving(false);
    }
  };

  const lookup = async () => {
    if (!lookupSerial) return;
    try {
      const res = await adminCatalogApi.getUnitBySerial(lookupSerial);
      setLookupResult(res.data);
    } catch {
      setLookupResult(null);
    }
  };

  const loadUnitsForVariant = async (id: string) => {
    setViewVariantId(id);
    if (!id) {
      setUnits(null);
      return;
    }
    setIsLoadingUnits(true);
    try {
      const res = await adminCatalogApi.getUnitsByVariant(Number(id));
      setUnits(res.data);
    } finally {
      setIsLoadingUnits(false);
    }
  };

  return (
    <div className="space-y-10">
      <h1 className="font-serif text-3xl">Inventory</h1>

      <section className="rounded-sm border border-ink/10 bg-white p-5">
        <p className="mb-4 font-serif text-lg">Receive new stock</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <Select label="Variant" value={variantId} onChange={(e) => setVariantId(e.target.value)}>
            <option value="">Select variant…</option>
            {variants.map((v) => (
              <option key={v.id} value={v.id}>
                {v.sku}
              </option>
            ))}
          </Select>
          <div className="flex flex-col gap-1.5 sm:col-span-1">
            <label className="text-xs font-medium uppercase tracking-wider text-ink/70">
              Serial numbers (one per line)
            </label>
            <textarea
              rows={3}
              className="rounded-sm border border-ink/15 px-3 py-2 text-sm outline-none focus:border-ink"
              value={serialsText}
              onChange={(e) => setSerialsText(e.target.value)}
            />
          </div>
          <Button onClick={receive} isLoading={isReceiving} className="h-fit self-end">
            Receive
          </Button>
        </div>
      </section>

      <section className="rounded-sm border border-ink/10 bg-white p-5">
        <p className="mb-4 font-serif text-lg">Look up by serial number</p>
        <div className="flex gap-3">
          <Input value={lookupSerial} onChange={(e) => setLookupSerial(e.target.value)} placeholder="Serial number" />
          <Button onClick={lookup}>Look up</Button>
        </div>
        {lookupResult === null && <p className="mt-3 text-sm text-red-600">Not found.</p>}
        {lookupResult && (
          <div className="mt-4 rounded-sm bg-ink/[0.03] p-4 text-sm">
            <p>
              Status: <Badge value={lookupResult.status} />
            </p>
            <p className="mt-2 text-ink/60">Received {formatDate(lookupResult.createdAt)}</p>
            {lookupResult.orderItem?.order && <p className="text-ink/60">Order #{lookupResult.orderItem.order.orderNumber}</p>}
          </div>
        )}
      </section>

      <section className="rounded-sm border border-ink/10 bg-white p-5">
        <p className="mb-4 font-serif text-lg">Units by variant</p>
        <Select value={viewVariantId} onChange={(e) => loadUnitsForVariant(e.target.value)} className="max-w-xs">
          <option value="">Select variant…</option>
          {variants.map((v) => (
            <option key={v.id} value={v.id}>
              {v.sku}
            </option>
          ))}
        </Select>
        {units && (
          <div className="mt-4">
            <DataTable
              columns={[
                { header: 'Serial', accessor: (r) => r.serialNumber },
                { header: 'Status', accessor: (r) => <Badge value={r.status} /> },
                { header: 'Received', accessor: (r) => formatDate(r.createdAt) },
              ]}
              rows={units}
              keyExtractor={(r) => r.id}
              isLoading={isLoadingUnits}
            />
          </div>
        )}
      </section>
    </div>
  );
}
