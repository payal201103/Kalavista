"use client";

import React, { createContext, useContext, useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { 
  CartManager,
  getCartItemCount,
  getCartSubtotal
} from '@/lib/shopify/cart';
import { ShopifyCart, ShopifyCartLine } from '@/types/shopify';
import AddToCartButton from '@/components/AddToCartButton';

export interface CartItem {
  id: string;
  variantId: string;
  productId: string;
  productHandle?: string;
  title: string;
  quantity: number;
  price: {
    amount: string;
    currencyCode: string;
  };
  image?: {
    url: string;
    altText?: string;
  };
  selectedOptions: Array<{
    name: string;
    value: string;
  }>;
}

interface CartContextType {
  cart: ShopifyCart | null;
  cartItems: CartItem[];
  checkoutUrl: string;
  itemCount: number;
  subtotal: number;
  isLoading: boolean;
  isAddingToCart: boolean;
  addItem: (variantId: string, quantity?: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  updateQuantity: (lineId: string, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>;
  refreshCart: () => Promise<void>;
  isItemInCart: (variantId: string) => boolean;
  getItemQuantity: (variantId: string) => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Global state to prevent multiple simultaneous API calls
let pendingRefresh: Promise<ShopifyCart | null> | null = null;
let lastRefreshTime = 0;
const REFRESH_DEBOUNCE_MS = 300; // Debounce refresh calls by 300ms

// Request deduplication: if a refresh is already in progress, return the same promise
async function deduplicatedRefresh(cartManager: CartManager): Promise<ShopifyCart | null> {
  const now = Date.now();
  
  // If there's a pending request and it's recent, return it
  if (pendingRefresh && (now - lastRefreshTime) < REFRESH_DEBOUNCE_MS) {
    return pendingRefresh;
  }
  
  // Create new refresh request
  lastRefreshTime = now;
  pendingRefresh = cartManager.getCurrentCart().catch(error => {
    console.error('Failed to refresh cart:', error);
    return null;
  }).finally(() => {
    // Clear pending request after a delay to allow debouncing
    setTimeout(() => {
      pendingRefresh = null;
    }, REFRESH_DEBOUNCE_MS);
  });
  
  return pendingRefresh;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<ShopifyCart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [checkoutUrl, setCheckoutUrl] = useState<string>('');
  const cartManager = CartManager.getInstance();
  const refreshTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isInitializedRef = useRef(false);

  const refreshCart = useCallback(async () => {
    // Clear any pending debounced refresh
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
      refreshTimeoutRef.current = null;
    }

    // Debounce the refresh call
    return new Promise<void>((resolve) => {
      refreshTimeoutRef.current = setTimeout(async () => {
        try {
          const currentCart = await deduplicatedRefresh(cartManager);
          setCart(currentCart);
          if (currentCart) {
            setCheckoutUrl(currentCart.checkoutUrl || '');
          }
        } catch (error) {
          console.error('Failed to refresh cart:', error);
        } finally {
          resolve();
        }
      }, REFRESH_DEBOUNCE_MS);
    });
  }, [cartManager]);

  useEffect(() => {
    // Only initialize once
    if (isInitializedRef.current) return;
    isInitializedRef.current = true;

    const initializeCart = async () => {
      try {
        setIsLoading(true);
        const currentCart = await cartManager.getCurrentCart();
        setCart(currentCart);
        setCheckoutUrl(currentCart?.checkoutUrl || '');
      } catch (error) {
        console.error('Failed to initialize cart:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeCart();

    // Listen for cart update events - but only for our specific cart-updated event
    const handleCartUpdate = (event: Event) => {
      // Only refresh if it's our custom event, not storage events
      if (event.type === 'cart-updated') {
        refreshCart();
      }
    };

    // Listen for storage events - but only for cart ID changes
    const handleStorageChange = (event: StorageEvent) => {
      // Only react to cart ID changes, not all storage events
      if (event.key === 'shopify-cart-id') {
        refreshCart();
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('cart-updated', handleCartUpdate);
      window.addEventListener('storage', handleStorageChange);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('cart-updated', handleCartUpdate);
        window.removeEventListener('storage', handleStorageChange);
      }
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, [refreshCart]);

  const addItem = useCallback(async (variantId: string, quantity: number = 1) => {
    try {
      setIsAddingToCart(true);
      const updatedCart = await cartManager.addItem(variantId, quantity);
      console.log("add to cart", AddToCartButton);
      setCart(updatedCart);
      setCheckoutUrl(updatedCart?.checkoutUrl || '');
      
      // Dispatch event for other components, but don't trigger refresh here
      // since we already have the updated cart
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cart-updated'));
      }
    } catch (error) {
      console.error('Failed to add item to cart:', error);
      // Refresh cart on error to get current state
      await refreshCart();
    } finally {
      setIsAddingToCart(false);
    }
  }, [cartManager, refreshCart]);

  const removeItem = useCallback(async (lineId: string) => {
    try {
      const updatedCart = await cartManager.removeItem(lineId);
      setCart(updatedCart);
      setCheckoutUrl(updatedCart?.checkoutUrl || '');
      
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cart-updated'));
      }
    } catch (error) {
      console.error('Failed to remove item from cart:', error);
      await refreshCart();
    }
  }, [cartManager, refreshCart]);

  const updateQuantity = useCallback(async (lineId: string, quantity: number) => {
    try {
      const updatedCart = await cartManager.updateItem(lineId, quantity);
      setCart(updatedCart);
      setCheckoutUrl(updatedCart?.checkoutUrl || '');
      
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cart-updated'));
      }
    } catch (error) {
      console.error('Failed to update cart item quantity:', error);
      await refreshCart();
    }
  }, [cartManager, refreshCart]);

  const clearCart = useCallback(async () => {
    try {
      if (cart?.lines?.edges) {
        for (const edge of cart.lines.edges) {
          await cartManager.removeItem(edge.node.id);
        }
      }
      await cartManager.clearCart();
      setCart(null);
      setCheckoutUrl('');
      
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cart-updated'));
      }
    } catch (error) {
      console.error('Failed to clear cart:', error);
      await refreshCart();
    }
  }, [cart, cartManager, refreshCart]);

  const isItemInCart = useCallback((variantId: string): boolean => {
    if (!cart?.lines?.edges) return false;
    return cart.lines.edges.some((edge: { node: ShopifyCartLine }) => 
      edge.node.merchandise.id === variantId
    );
  }, [cart]);

  const getItemQuantity = useCallback((variantId: string): number => {
    if (!cart?.lines?.edges) return 0;
    const item = cart.lines.edges.find((edge: { node: ShopifyCartLine }) => 
      edge.node.merchandise.id === variantId
    );
    return item ? item.node.quantity : 0;
  }, [cart]);

  // Memoize cartItems to prevent unnecessary recalculations
  const cartItems: CartItem[] = useMemo(() => {
    return cart?.lines?.edges?.map((edge: { node: ShopifyCartLine }) => ({
      id: edge.node.id,
      variantId: edge.node.merchandise.id,
      productId: edge.node.merchandise.product?.id || '',
      productHandle: edge.node.merchandise.product?.handle,
      title: edge.node.merchandise.product?.title || edge.node.merchandise.title,
      quantity: edge.node.quantity,
      price: edge.node.merchandise.price,
      image: edge.node.merchandise.image ? {
        url: edge.node.merchandise.image.url,
        altText: edge.node.merchandise.image.altText,
      } : undefined,
      selectedOptions: edge.node.merchandise.selectedOptions,
    })) || [];
  }, [cart?.lines?.edges]);

  // Memoize itemCount and subtotal calculations
  const itemCount = useMemo(() => getCartItemCount(cart), [cart]);
  const subtotal = useMemo(() => getCartSubtotal(cart), [cart]);

  // Memoize context value to prevent unnecessary re-renders
  const value: CartContextType = useMemo(() => ({
    cart,
    cartItems,
    checkoutUrl,
    itemCount,
    subtotal,
    isLoading,
    isAddingToCart,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    refreshCart,
    isItemInCart,
    getItemQuantity,
  }), [
    cart,
    cartItems,
    checkoutUrl,
    itemCount,
    subtotal,
    isLoading,
    isAddingToCart,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    refreshCart,
    isItemInCart,
    getItemQuantity,
  ]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextType {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}

