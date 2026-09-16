import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { cartApi } from '@/api/cart';
import { normalizeError } from '@/api/client';
import { useAuth } from './AuthContext';
import type { Cart } from '@/types';

interface CartContextValue {
  cart: Cart | null;
  itemCount: number;
  isLoading: boolean;
  refresh: () => Promise<void>;
  addItem: (variantId: number, quantity: number) => Promise<void>;
  updateItem: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(null);
      return;
    }
    setIsLoading(true);
    try {
      const res = await cartApi.get();
      setCart(res.data);
    } catch (err) {
      throw normalizeError(err);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  const addItem = async (variantId: number, quantity: number) => {
    await cartApi.addItem(variantId, quantity);
    await refresh();
  };

  const updateItem = async (itemId: number, quantity: number) => {
    await cartApi.updateItem(itemId, quantity);
    await refresh();
  };

  const removeItem = async (itemId: number) => {
    await cartApi.removeItem(itemId);
    await refresh();
  };

  const itemCount = cart?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  return (
    <CartContext.Provider value={{ cart, itemCount, isLoading, refresh, addItem, updateItem, removeItem }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
