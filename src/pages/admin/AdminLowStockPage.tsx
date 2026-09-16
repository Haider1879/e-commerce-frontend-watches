import { useEffect, useState } from 'react';
import { adminCatalogApi } from '@/api/admin/catalog';
import type { ProductVariant } from '@/types';
import { formatMoney } from '@/lib/format';
import { DataTable } from '@/components/ui/DataTable';

export function AdminLowStockPage() {
  const [rows, setRows] = useState<(ProductVariant & { productName: string })[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    adminCatalogApi
      .getLowStock()
      .then((res) => setRows(res.data))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      <h1 className="mb-6 font-serif text-3xl">Low Stock</h1>
      <DataTable
        columns={[
          { header: 'Product', accessor: (r) => r.productName },
          { header: 'SKU', accessor: (r) => r.sku },
          { header: 'Dial', accessor: (r) => r.dialColor || '—' },
          { header: 'Case', accessor: (r) => r.caseSize || '—' },
          {
            header: 'Stock',
            accessor: (r) => <span className="text-amber-700">{r.stockQuantity}</span>,
          },
          { header: 'Threshold', accessor: (r) => r.lowStockThreshold },
          { header: 'Price', accessor: (r) => formatMoney(r.price) },
        ]}
        rows={rows}
        keyExtractor={(r) => r.id}
        isLoading={isLoading}
        emptyTitle="Nothing is running low"
      />
    </div>
  );
}
