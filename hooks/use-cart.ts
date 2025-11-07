import { useState, useCallback, useEffect } from 'react';
import { toast } from '@/hooks/use-toast';
import { 
  CartManager,
  getCartItemCount,
  getCartSubtotal
} from '@/lib/shopify/cart';
import { ShopifyCart, ShopifyCartLine } from '@/types/shopify';

export interface CartItem {
  id: string;
  variantId: string;
  productId: string;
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

export interface UseCartReturn {
  cart: ShopifyCart | null;
  cartItems: CartItem[];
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

export function useCart(): UseCartReturn {
  const [cart, setCart] = useState<ShopifyCart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const cartManager = CartManager.getInstance();

  // Initialize cart on mount
  useEffect(() => {
    initializeCart();
  }, []);

  const initializeCart = async () => {
    try {
      setIsLoading(true);
      const currentCart = await cartManager.getCurrentCart();
      setCart(currentCart);
    } catch (error) {
      console.error('Failed to initialize cart:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshCart = useCallback(async () => {
    try {
      const currentCart = await cartManager.getCurrentCart();
      setCart(currentCart);
    } catch (error) {
      console.error('Failed to refresh cart:', error);
    }
  }, [cartManager]);

  const addItem = useCallback(async (variantId: string, quantity: number = 1) => {
    try {
      console.log('Adding item to cart:', variantId, 'Quantity:', quantity);
      setIsAddingToCart(true);
      const updatedCart = await cartManager.addItem(variantId, quantity);
      setCart(updatedCart);
      toast({
        title: "Added to cart",
        description: "Item has been added to your cart successfully.",
      });
    } catch (error) {
      console.error('Failed to add item to cart:', error);
      toast({
        title: "Error",
        description: "Failed to add item to cart. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAddingToCart(false);
    }
  }, [cartManager]);

  const removeItem = useCallback(async (lineId: string) => {
    try {
      const updatedCart = await cartManager.removeItem(lineId);
      setCart(updatedCart);
      toast({
        title: "Removed from cart",
        description: "Item has been removed from your cart.",
      });
    } catch (error) {
      console.error('Failed to remove item from cart:', error);
      toast({
        title: "Error",
        description: "Failed to remove item from cart. Please try again.",
        variant: "destructive",
      });
    }
  }, [cartManager]);

  const updateQuantity = useCallback(async (lineId: string, quantity: number) => {
    try {
      const updatedCart = await cartManager.updateItem(lineId, quantity);
      setCart(updatedCart);
    } catch (error) {
      console.error('Failed to update cart item quantity:', error);
      toast({
        title: "Error",
        description: "Failed to update item quantity. Please try again.",
        variant: "destructive",
      });
    }
  }, [cartManager]);

  const clearCart = useCallback(async () => {
    try {
      // Remove all items one by one
      if (cart?.lines?.edges) {
        for (const edge of cart.lines.edges) {
          await cartManager.removeItem(edge.node.id);
        }
      }
      await refreshCart();
      toast({
        title: "Cart cleared",
        description: "All items have been removed from your cart.",
      });
    } catch (error) {
      console.error('Failed to clear cart:', error);
      toast({
        title: "Error",
        description: "Failed to clear cart. Please try again.",
        variant: "destructive",
      });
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

  // Derived values
  const cartItems: CartItem[] = cart?.lines?.edges?.map((edge: { node: ShopifyCartLine }) => ({
    id: edge.node.id,
    variantId: edge.node.merchandise.id,
    productId: edge.node.merchandise.product?.id || '',
    title: edge.node.merchandise.product?.title || edge.node.merchandise.title,
    quantity: edge.node.quantity,
    price: edge.node.merchandise.price,
    image: edge.node.merchandise.image ? {
      url: edge.node.merchandise.image.url,
      altText: edge.node.merchandise.image.altText,
    } : undefined,
    selectedOptions: edge.node.merchandise.selectedOptions,
  })) || [];

  const itemCount = getCartItemCount(cart);
  const subtotal = getCartSubtotal(cart);

  return {
    cart,
    cartItems,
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
  };
}
