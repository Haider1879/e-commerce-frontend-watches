import { adminCatalogApi } from '@/api/admin/catalog';
import type { Brand } from '@/types';
import { SimpleCrudPage } from './SimpleCrudPage';

export function AdminBrandsPage() {
  return (
    <SimpleCrudPage<Brand>
      title="Brands"
      addLabel="Add brand"
      columns={[
        { header: 'Name', accessor: (r) => r.name },
        { header: 'Slug', accessor: (r) => r.slug },
        { header: 'Logo', accessor: (r) => (r.logoUrl ? <img src={r.logoUrl} className="h-8" /> : '—') },
      ]}
      fields={[
        { name: 'name', label: 'Name', required: true },
        { name: 'slug', label: 'Slug', required: true, placeholder: 'e.g. rolex' },
      ]}
      emptyForm={{ name: '', slug: '' }}
      api={{
        list: adminCatalogApi.listBrands,
        create: adminCatalogApi.createBrand,
        update: adminCatalogApi.updateBrand,
        remove: adminCatalogApi.deleteBrand,
      }}
    />
  );
}
