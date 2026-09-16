import { useEffect, useState } from 'react';
import { adminCatalogApi } from '@/api/admin/catalog';
import type { Brand, Collection } from '@/types';
import { SimpleCrudPage } from './SimpleCrudPage';

export function AdminCollectionsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);

  useEffect(() => {
    adminCatalogApi.listBrands().then((res) => setBrands(res.data));
  }, []);

  return (
    <SimpleCrudPage<Collection>
      title="Collections"
      addLabel="Add collection"
      columns={[
        { header: 'Name', accessor: (r) => r.name },
        { header: 'Slug', accessor: (r) => r.slug },
        { header: 'Brand', accessor: (r) => brands.find((b) => b.id === r.brandId)?.name || r.brandId },
      ]}
      fields={[
        {
          name: 'brandId',
          label: 'Brand',
          type: 'select',
          required: true,
          options: brands.map((b) => ({ value: String(b.id), label: b.name })),
        },
        { name: 'name', label: 'Name', required: true },
        { name: 'slug', label: 'Slug', required: true },
        { name: 'description', label: 'Description', type: 'textarea' },
      ]}
      emptyForm={{ brandId: '', name: '', slug: '', description: '' }}
      toPayload={(f) => ({ ...f, brandId: Number(f.brandId) })}
      api={{
        list: adminCatalogApi.listCollections,
        create: adminCatalogApi.createCollection,
        update: adminCatalogApi.updateCollection,
        remove: adminCatalogApi.deleteCollection,
      }}
    />
  );
}
