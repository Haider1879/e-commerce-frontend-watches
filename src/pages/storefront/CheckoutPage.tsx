import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { ordersApi } from '@/api/orders';
import { normalizeError } from '@/api/client';
import { useToast } from '@/context/ToastContext';
import { formatMoney } from '@/lib/format';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { AddressesPanel } from './AddressesPanel';

export function CheckoutPage() {
  const { cart, isLoading, refresh } = useCart();
  const [addressId, setAddressId] = useState<number | undefined>();
  const [isPlacing, setIsPlacing] = useState(false);
  const { push } = useToast();
  const navigate = useNavigate();

  if (isLoading && !cart) return <Spinner className="min-h-[50vh]" />;
  if (!cart || cart.items.length === 0) {
    return <EmptyState title="Your cart is empty" subtitle="Add items before checking out." />;
  }

  const placeOrder = async () => {
    if (!addressId) {
      push('Please select a shipping address', 'error');
      return;
    }
    setIsPlacing(true);
    try {
      const res = await ordersApi.checkout(addressId);
      await refresh();
      push('Order placed successfully', 'success');
      navigate(`/orders/${res.data.order.id}`);
    } catch (err) {
      push(normalizeError(err).message, 'error');
    } finally {
      setIsPlacing(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl">Checkout</h1>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          <p className="mb-4 font-serif text-xl">Shipping address</p>
          <AddressesPanel selectable selectedId={addressId} onSelect={setAddressId} />
        </div>

        <div className="h-fit rounded-sm border border-ink/10 p-6">
          <p className="mb-4 font-serif text-xl">Order summary</p>
          <div className="space-y-2 text-sm">
            {cart.items.map((i) => (
              <div key={i.id} className="flex justify-between text-ink/70">
                <span>
                  {i.variant.product?.name || i.variant.sku} × {i.quantity}
                </span>
                <span>{formatMoney(Number(i.variant.price) * i.quantity)}</span>
              </div>
            ))}
            <div className="flex justify-between border-t border-ink/10 pt-2">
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
          <Button className="mt-6 w-full" size="lg" isLoading={isPlacing} onClick={placeOrder}>
            Place order
          </Button>
        </div>
      </div>
    </div>
  );
}
