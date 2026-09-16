import { useEffect, useState } from 'react';
import { adminCatalogApi } from '@/api/admin/catalog';
import type { Collection, Product } from '@/types';
import { SimpleCrudPage } from './SimpleCrudPage';

export function AdminProductsPage() {
  const [collections, setCollections] = useState<Collection[]>([]);

  useEffect(() => {
    adminCatalogApi.listCollections().then((res) => setCollections(res.data));
  }, []);

  return (
    <SimpleCrudPage<Product>
      title="Products"
      addLabel="Add product"
      columns={[
        { header: 'Name', accessor: (r) => r.name },
        { header: 'Slug', accessor: (r) => r.slug },
        { header: 'Collection', accessor: (r) => collections.find((c) => c.id === r.collectionId)?.name || r.collectionId },
        { header: 'Movement', accessor: (r) => r.movementType || '—' },
        { header: 'Variants', accessor: (r) => r.variants?.length ?? 0 },
      ]}
      fields={[
        {
          name: 'collectionId',
          label: 'Collection',
          type: 'select',
          required: true,
          options: collections.map((c) => ({ value: String(c.id), label: c.name })),
        },
        { name: 'name', label: 'Name', required: true },
        { name: 'slug', label: 'Slug', required: true },
        { name: 'movementType', label: 'Movement type', placeholder: 'automatic, quartz…' },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
      emptyForm={{ collectionId: '', name: '', slug: '', movementType: '', description: '' }}
      toPayload={(f) => ({ ...f, collectionId: Number(f.collectionId) })}
      api={{
        list: adminCatalogApi.listProducts,
        create: adminCatalogApi.createProduct,
        update: adminCatalogApi.updateProduct,
        remove: adminCatalogApi.deleteProduct,
      }}
    />
  );
}
