import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { catalogApi } from '@/api/catalog';
import type { CatalogFilters, Pagination, ProductListItem } from '@/types';
import { formatMoney } from '@/lib/format';
import { Spinner } from '@/components/ui/Spinner';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';

export function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<ProductListItem[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const filters: CatalogFilters = {
    movement_type: searchParams.get('movement_type') || undefined,
    dial_color: searchParams.get('dial_color') || undefined,
    case_size: searchParams.get('case_size') || undefined,
    case_material: searchParams.get('case_material') || undefined,
    brand: searchParams.get('brand') || undefined,
    price_min: searchParams.get('price_min') ? Number(searchParams.get('price_min')) : undefined,
    price_max: searchParams.get('price_max') ? Number(searchParams.get('price_max')) : undefined,
    sort: (searchParams.get('sort') as CatalogFilters['sort']) || 'newest',
    page: searchParams.get('page') ? Number(searchParams.get('page')) : 1,
    limit: 12,
  };

  useEffect(() => {
    setIsLoading(true);
    catalogApi
      .list(filters)
      .then((res) => {
        setProducts(res.data);
        setPagination(res.pagination ?? null);
      })
      .finally(() => setIsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl">The Collection</h1>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[220px_1fr]">
        <aside className="space-y-5">
          <Select
            label="Sort by"
            value={filters.sort}
            onChange={(e) => updateParam('sort', e.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </Select>

          <Input
            label="Movement type"
            placeholder="e.g. automatic"
            defaultValue={filters.movement_type}
            onBlur={(e) => updateParam('movement_type', e.target.value)}
          />
          <Input
            label="Dial color"
            placeholder="e.g. black"
            defaultValue={filters.dial_color}
            onBlur={(e) => updateParam('dial_color', e.target.value)}
          />
          <Input
            label="Case size"
            placeholder="e.g. 41mm"
            defaultValue={filters.case_size}
            onBlur={(e) => updateParam('case_size', e.target.value)}
          />
          <Input
            label="Case material"
            placeholder="e.g. steel"
            defaultValue={filters.case_material}
            onBlur={(e) => updateParam('case_material', e.target.value)}
          />
          <Input
            label="Brand (slug)"
            placeholder="e.g. rolex"
            defaultValue={filters.brand}
            onBlur={(e) => updateParam('brand', e.target.value)}
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Min price"
              type="number"
              defaultValue={filters.price_min}
              onBlur={(e) => updateParam('price_min', e.target.value)}
            />
            <Input
              label="Max price"
              type="number"
              defaultValue={filters.price_max}
              onBlur={(e) => updateParam('price_max', e.target.value)}
            />
          </div>
          <Button variant="ghost" size="sm" onClick={() => setSearchParams({})} className="w-full">
            Clear filters
          </Button>
        </aside>

        <div>
          {isLoading ? (
            <Spinner />
          ) : products.length === 0 ? (
            <EmptyState title="No watches match these filters" subtitle="Try widening your search." />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-6 md:grid-cols-3">
                {products.map((p) => (
                  <Link
                    key={p.variantId}
                    to={`/products/${p.productSlug}`}
                    className="group block overflow-hidden rounded-sm border border-ink/10 transition-shadow hover:shadow-lg"
                  >
                    <div className="aspect-square overflow-hidden bg-neutral-100">
                      {p.primaryImageUrl ? (
                        <img
                          src={p.primaryImageUrl}
                          alt={p.productName}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-ink/20">No image</div>
                      )}
                    </div>
                    <div className="p-4">
                      <p className="text-xs uppercase tracking-wider text-ink/40">{p.brandName}</p>
                      <p className="mt-1 font-serif text-lg">{p.productName}</p>
                      <p className="mt-1 text-sm text-ink/70">{formatMoney(p.price)}</p>
                      {p.stockQuantity <= 0 && <p className="mt-1 text-xs text-red-600">Out of stock</p>}
                    </div>
                  </Link>
                ))}
              </div>

              {pagination && pagination.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => updateParam('page', String(p))}
                      className={`h-9 w-9 rounded-sm text-sm ${
                        p === pagination.page ? 'bg-ink text-white' : 'border border-ink/15 hover:bg-ink/5'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
