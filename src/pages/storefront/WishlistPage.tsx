import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { wishlistApi } from '@/api/wishlist';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { normalizeError } from '@/api/client';
import type { Wishlist } from '@/types';
import { formatMoney } from '@/lib/format';
import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';

export function WishlistPage() {
  const [wishlist, setWishlist] = useState<Wishlist | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { addItem } = useCart();
  const { push } = useToast();

  const load = () => {
    setIsLoading(true);
    wishlistApi
      .get()
      .then((res) => setWishlist(res.data))
      .finally(() => setIsLoading(false));
  };

  useEffect(load, []);

  const handleRemove = async (itemId: number) => {
    try {
      await wishlistApi.removeItem(itemId);
      push('Removed from wishlist', 'info');
      load();
    } catch (err) {
      push(normalizeError(err).message, 'error');
    }
  };

  const handleMoveToCart = async (variantId: number, itemId: number) => {
    try {
      await addItem(variantId, 1);
      await wishlistApi.removeItem(itemId);
      push('Moved to cart', 'success');
      load();
    } catch (err) {
      push(normalizeError(err).message, 'error');
    }
  };

  if (isLoading) return <Spinner className="min-h-[50vh]" />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl">Wishlist</h1>

      {!wishlist || wishlist.items.length === 0 ? (
        <div className="mt-10">
          <EmptyState title="Your wishlist is empty" subtitle="Save pieces you're considering for later." />
          <div className="mt-6 text-center">
            <Link to="/products">
              <Button>Browse watches</Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {wishlist.items.map((item) => (
            <div key={item.id} className="rounded-sm border border-ink/10 p-4">
              <div className="aspect-square overflow-hidden rounded-sm bg-neutral-100">
                {item.variant.primaryImageUrl && (
                  <img src={item.variant.primaryImageUrl} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <p className="mt-3 font-serif text-lg">{item.variant.product?.name || item.variant.sku}</p>
              <p className="text-sm text-ink/60">{formatMoney(item.variant.price)}</p>
              <div className="mt-3 flex gap-2">
                <Button size="sm" onClick={() => handleMoveToCart(item.variantId, item.id)}>
                  Move to cart
                </Button>
                <Button size="sm" variant="ghost" onClick={() => handleRemove(item.id)}>
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
