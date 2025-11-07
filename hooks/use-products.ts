import { useState, useEffect, useCallback } from 'react';
import { ShopifyProduct } from '@/types/shopify';
import { getFeaturedProducts, getNewArrivals, searchProducts } from '@/lib/shopify/products';
import { getCollections } from '@/lib/shopify/collections';

export interface UseProductsReturn {
  products: ShopifyProduct[];
  isLoading: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => Promise<void>;
  refresh: () => Promise<void>;
}

export function useFeaturedProducts(limit: number = 8, collectionHandle?: string): UseProductsReturn {
  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getFeaturedProducts(limit, collectionHandle);
      setProducts(result.products);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load featured products');
    } finally {
      setIsLoading(false);
    }
  }, [limit, collectionHandle]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return {
    products,
    isLoading,
    error,
    hasMore: false, // Featured products don't paginate
    loadMore: async () => {}, // No-op for featured products
    refresh: loadProducts,
  };
}

export function useNewArrivals(limit: number = 6, collectionHandle?: string): UseProductsReturn {
  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getNewArrivals(limit, collectionHandle);
      setProducts(result.products);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load new arrivals');
    } finally {
      setIsLoading(false);
    }
  }, [limit, collectionHandle]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return {
    products,
    isLoading,
    error,
    hasMore: false, // New arrivals don't paginate
    loadMore: async () => {}, // No-op for new arrivals
    refresh: loadProducts,
  };
}

export interface UseSearchProductsReturn extends UseProductsReturn {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  suggestions: string[];
  isSearching: boolean;
}

export function useSearchProducts(initialQuery: string = ''): UseSearchProductsReturn {
  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [isLoading, setIsLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const performSearch = useCallback(async (query: string) => {
    if (!query.trim()) {
      setProducts([]);
      return;
    }

    try {
      setIsSearching(true);
      setError(null);
      const result = await searchProducts(query, 20);
      setProducts(result.products);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search products');
    } finally {
      setIsSearching(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery) {
        performSearch(searchQuery);
      } else {
        setProducts([]);
      }
    }, 300); // Debounce search

    return () => clearTimeout(timeoutId);
  }, [searchQuery, performSearch]);

  return {
    products,
    isLoading: isLoading || isSearching,
    error,
    hasMore: false, // Search results don't paginate
    loadMore: async () => {}, // No-op for search
    refresh: () => performSearch(searchQuery),
    searchQuery,
    setSearchQuery,
    suggestions,
    isSearching,
  };
}

export interface UseCollectionsReturn {
  collections: any[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useCollections(limit: number = 10): UseCollectionsReturn {
  const [collections, setCollections] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCollections = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getCollections(limit);
      setCollections(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load collections');
    } finally {
      setIsLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    loadCollections();
  }, [loadCollections]);

  return {
    collections,
    isLoading,
    error,
    refresh: loadCollections,
  };
}
