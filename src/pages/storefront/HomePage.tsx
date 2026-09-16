import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { catalogApi } from '@/api/catalog';
import type { ProductListItem } from '@/types';
import { formatMoney } from '@/lib/format';
import { Spinner } from '@/components/ui/Spinner';

export function HomePage() {
  const [featured, setFeatured] = useState<ProductListItem[] | null>(null);

  useEffect(() => {
    catalogApi
      .list({ sort: 'newest', limit: 4, page: 1 })
      .then((res) => setFeatured(res.data))
      .catch(() => setFeatured([]));
  }, []);

  return (
    <div>
      <section className="relative flex min-h-[70vh] items-center justify-center bg-ink text-center text-white">
        <div className="px-4">
          <p className="mb-4 text-xs uppercase tracking-[0.3em] text-gold">Since forever, made to last</p>
          <h1 className="font-serif text-5xl leading-tight sm:text-6xl">Timepieces worth passing down</h1>
          <p className="mx-auto mt-5 max-w-lg text-white/60">
            Swiss-grade movements, hand-finished cases, and a story on every wrist.
          </p>
          <Link
            to="/products"
            className="mt-8 inline-block rounded-sm bg-gold px-8 py-3.5 text-sm font-medium tracking-wide text-white transition-colors hover:bg-gold-dark"
          >
            Explore the collection
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between">
          <h2 className="font-serif text-3xl">New arrivals</h2>
          <Link to="/products" className="text-sm text-gold hover:underline">
            View all →
          </Link>
        </div>

        {featured === null ? (
          <Spinner />
        ) : featured.length === 0 ? (
          <p className="text-ink/50">No products yet — check back soon.</p>
        ) : (
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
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
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
