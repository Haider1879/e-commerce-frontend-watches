import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { catalogApi } from '@/api/catalog';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { wishlistApi } from '@/api/wishlist';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import type { Product, ProductVariant } from '@/types';
import { formatMoney } from '@/lib/format';
import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const { push } = useToast();

  const [product, setProduct] = useState<Product | null | undefined>(undefined);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    if (!slug) return;
    catalogApi
      .getBySlug(slug)
      .then((res) => {
        setProduct(res.data);
        setSelectedVariant(res.data.variants?.[0] ?? null);
      })
      .catch(() => setProduct(null));
  }, [slug]);

  const specs = useMemo(() => {
    if (!selectedVariant) return [];
    const groups: { label: string; data: Record<string, unknown> }[] = [
      { label: 'Movement', data: selectedVariant.movementSpecs || {} },
      { label: 'Case', data: selectedVariant.caseSpecs || {} },
      { label: 'Strap', data: selectedVariant.strapSpecs || {} },
      { label: 'Dial', data: selectedVariant.dialSpecs || {} },
    ];
    return groups.filter((g) => Object.keys(g.data).length > 0);
  }, [selectedVariant]);

  if (product === undefined) return <Spinner className="min-h-[50vh]" />;
  if (product === null) return <EmptyState title="Watch not found" subtitle="It may have been removed." />;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      push('Please sign in to add items to your cart', 'info');
      return;
    }
    if (!selectedVariant) return;
    setIsBusy(true);
    try {
      await addItem(selectedVariant.id, quantity);
      push('Added to cart', 'success');
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsBusy(false);
    }
  };

  const handleAddToWishlist = async () => {
    if (!isAuthenticated) {
      push('Please sign in to use your wishlist', 'info');
      return;
    }
    if (!selectedVariant) return;
    setIsBusy(true);
    try {
      await wishlistApi.addItem(selectedVariant.id);
      push('Added to wishlist', 'success');
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-sm bg-neutral-100">
            {selectedVariant?.primaryImageUrl ? (
              <img
                src={selectedVariant.primaryImageUrl}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-ink/20">No image</div>
            )}
          </div>
          {selectedVariant && selectedVariant.imageUrls?.length > 0 && (
            <div className="mt-3 flex gap-3">
              {selectedVariant.imageUrls.map((url) => (
                <div key={url} className="h-20 w-20 overflow-hidden rounded-sm bg-neutral-100">
                  <img src={url} alt="" className="h-full w-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-xs uppercase tracking-widest text-ink/40">
            {product.collection?.brand?.name} — {product.collection?.name}
          </p>
          <h1 className="mt-2 font-serif text-4xl">{product.name}</h1>
          {product.movementType && <p className="mt-2 text-sm text-ink/50">{product.movementType}</p>}
          {selectedVariant && (
            <p className="mt-4 text-2xl text-gold">{formatMoney(selectedVariant.price, selectedVariant.currency)}</p>
          )}

          {product.description && <p className="mt-5 leading-relaxed text-ink/70">{product.description}</p>}

          {product.variants && product.variants.length > 1 && (
            <div className="mt-6">
              <p className="mb-2 text-xs uppercase tracking-wider text-ink/50">Choose a variant</p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariant(v)}
                    className={`rounded-sm border px-3 py-2 text-sm ${
                      selectedVariant?.id === v.id ? 'border-ink bg-ink text-white' : 'border-ink/20 hover:border-ink'
                    }`}
                  >
                    {v.dialColor || v.caseSize || v.sku}
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedVariant && (
            <div className="mt-6 grid grid-cols-2 gap-4 text-sm text-ink/70">
              {selectedVariant.caseSize && <p>Case size: {selectedVariant.caseSize}</p>}
              {selectedVariant.caseMaterial && <p>Case material: {selectedVariant.caseMaterial}</p>}
              {selectedVariant.dialColor && <p>Dial color: {selectedVariant.dialColor}</p>}
              {selectedVariant.referenceNumber && <p>Ref: {selectedVariant.referenceNumber}</p>}
              <p className={selectedVariant.stockQuantity > 0 ? 'text-emerald-700' : 'text-red-600'}>
                {selectedVariant.stockQuantity > 0
                  ? `${selectedVariant.stockQuantity} in stock`
                  : 'Out of stock'}
              </p>
            </div>
          )}

          <div className="mt-8 flex items-center gap-3">
            <input
              type="number"
              min={1}
              max={selectedVariant?.stockQuantity || 1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
              className="w-20 rounded-sm border border-ink/15 px-3 py-2.5 text-sm"
            />
            <Button
              onClick={handleAddToCart}
              isLoading={isBusy}
              disabled={!selectedVariant || selectedVariant.stockQuantity <= 0}
              size="lg"
            >
              Add to cart
            </Button>
            <Button onClick={handleAddToWishlist} variant="ghost" size="lg" disabled={!selectedVariant}>
              ♡ Wishlist
            </Button>
          </div>

          {specs.length > 0 && (
            <div className="mt-10 space-y-6 border-t border-ink/10 pt-6">
              {specs.map((group) => (
                <div key={group.label}>
                  <p className="mb-2 font-serif text-lg">{group.label}</p>
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                    {Object.entries(group.data).map(([k, v]) => (
                      <div key={k} className="contents">
                        <dt className="capitalize text-ink/50">{k.replace(/_/g, ' ')}</dt>
                        <dd>{String(v)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
