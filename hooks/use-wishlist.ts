import { useState, useCallback, useEffect } from 'react';
import { toast } from '@/hooks/use-toast';
import { ShopifyProduct } from '@/types/shopify';

export interface WishlistItem {
  id: string;
  productId: string;
  title: string;
  handle: string;
  price: {
    amount: string;
    currencyCode: string;
  };
  image?: {
    url: string;
    altText?: string;
  };
  addedAt: string;
}

export interface UseWishlistReturn {
  wishlistItems: WishlistItem[];
  itemCount: number;
  isLoading: boolean;
  addItem: (product: ShopifyProduct) => void;
  removeItem: (productId: string) => void;
  toggleItem: (product: ShopifyProduct) => void;
  clearWishlist: () => void;
  isItemInWishlist: (productId: string) => boolean;
}

const WISHLIST_STORAGE_KEY = 'shopify-wishlist';

export function useWishlist(): UseWishlistReturn {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize wishlist from localStorage on mount
  useEffect(() => {
    initializeWishlist();
  }, []);

  // Save to localStorage whenever wishlistItems changes
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistItems));
    }
  }, [wishlistItems, isLoading]);

  const initializeWishlist = () => {
    try {
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
        if (saved) {
          setWishlistItems(JSON.parse(saved));
        }
      }
    } catch (error) {
      console.error('Failed to initialize wishlist:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const addItem = useCallback((product: ShopifyProduct) => {
    const isAlreadyInWishlist = wishlistItems.some(item => item.productId === product.id);
    
    if (isAlreadyInWishlist) {
      toast({
        title: "Already in wishlist",
        description: "This item is already in your wishlist.",
      });
      return;
    }

    const wishlistItem: WishlistItem = {
      id: `wishlist-${product.id}-${Date.now()}`,
      productId: product.id,
      title: product.title,
      handle: product.handle,
      price: product.priceRange.minVariantPrice,
      image: product.images.edges[0] ? {
        url: product.images.edges[0].node.url,
        altText: product.images.edges[0].node.altText,
      } : undefined,
      addedAt: new Date().toISOString(),
    };

    setWishlistItems(prev => [wishlistItem, ...prev]);
    
    toast({
      title: "Added to wishlist",
      description: "Item has been added to your wishlist.",
    });
  }, [wishlistItems]);

  const removeItem = useCallback((productId: string) => {
    setWishlistItems(prev => prev.filter(item => item.productId !== productId));
    
    toast({
      title: "Removed from wishlist",
      description: "Item has been removed from your wishlist.",
    });
  }, []);

  const toggleItem = useCallback((product: ShopifyProduct) => {
    const isInWishlist = wishlistItems.some(item => item.productId === product.id);
    
    if (isInWishlist) {
      removeItem(product.id);
    } else {
      addItem(product);
    }
  }, [wishlistItems, addItem, removeItem]);

  const clearWishlist = useCallback(() => {
    setWishlistItems([]);
    
    toast({
      title: "Wishlist cleared",
      description: "All items have been removed from your wishlist.",
    });
  }, []);

  const isItemInWishlist = useCallback((productId: string): boolean => {
    return wishlistItems.some(item => item.productId === productId);
  }, [wishlistItems]);

  const itemCount = wishlistItems.length;

  return {
    wishlistItems,
    itemCount,
    isLoading,
    addItem,
    removeItem,
    toggleItem,
    clearWishlist,
    isItemInWishlist,
  };
}
