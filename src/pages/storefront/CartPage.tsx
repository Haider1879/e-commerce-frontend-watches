import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import { normalizeError } from '@/api/client';
import { formatMoney } from '@/lib/format';
import { Spinner } from '@/components/ui/Spinner';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';

export function CartPage() {
  const { cart, isLoading, updateItem, removeItem } = useCart();
  const { push } = useToast();
  const navigate = useNavigate();

  if (isLoading && !cart) return <Spinner className="min-h-[50vh]" />;

  if (!cart || cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState title="Your cart is empty" subtitle="Explore the collection to find your next piece." />
        <div className="mt-6 text-center">
          <Link to="/products">
            <Button>Browse watches</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleQty = async (itemId: number, qty: number) => {
    if (qty < 1) return;
    try {
      await updateItem(itemId, qty);
    } catch (err) {
      push(normalizeError(err).message, 'error');
    }
  };

  const handleRemove = async (itemId: number) => {
    try {
      await removeItem(itemId);
      push('Removed from cart', 'info');
    } catch (err) {
      push(normalizeError(err).message, 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl">Your Cart</h1>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_320px]">
        <div className="divide-y divide-ink/10">
          {cart.items.map((item) => (
            <div key={item.id} className="flex gap-4 py-5">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-sm bg-neutral-100">
                {item.variant.primaryImageUrl && (
                  <img src={item.variant.primaryImageUrl} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between">
                <div>
                  <p className="font-serif text-lg">{item.variant.product?.name || item.variant.sku}</p>
                  <p className="text-sm text-ink/50">
                    {item.variant.dialColor} · {item.variant.caseSize}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <input
                    type="number"
                    min={1}
                    max={item.variant.stockQuantity}
                    value={item.quantity}
                    onChange={(e) => handleQty(item.id, Number(e.target.value))}
                    className="w-16 rounded-sm border border-ink/15 px-2 py-1.5 text-sm"
                  />
                  <button onClick={() => handleRemove(item.id)} className="text-xs text-ink/40 hover:text-red-600">
                    Remove
                  </button>
                </div>
              </div>
              <p className="text-sm">{formatMoney(Number(item.variant.price) * item.quantity)}</p>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-sm border border-ink/10 p-6">
          <p className="mb-4 font-serif text-xl">Summary</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-ink/60">Subtotal</span>
              <span>{formatMoney(cart.summary.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink/60">Delivery</span>
              <span>{formatMoney(cart.summary.deliveryFee)}</span>
            </div>
            <div className="flex justify-between border-t border-ink/10 pt-2 font-medium">
              <span>Total</span>
              <span>{formatMoney(cart.summary.grandTotal)}</span>
            </div>
          </div>
          <Button className="mt-6 w-full" size="lg" onClick={() => navigate('/checkout')}>
            Checkout
          </Button>
        </div>
      </div>
    </div>
  );
}
