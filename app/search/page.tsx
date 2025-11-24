'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import ProductCard from '@/components/product/product-card';
import { ShopifyProduct } from '@/types/shopify';
// Removed direct import - now using server-side API route
import { ProductGridSkeleton } from '@/components/ProductGridSkeleton';
import { useDebounce } from '@/hooks/use-debounce';

function SearchPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q') || '';

  const [searchQuery, setSearchQuery] = useState(query);
  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Debounce search query for API calls (300ms delay)
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    setSearchQuery(query);
  }, [query]);

  useEffect(() => {
    const performSearch = async () => {
      if (!debouncedSearchQuery.trim()) {
        setProducts([]);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        // Use server-side API route instead of direct Shopify call
        const response = await fetch(`/api/search?q=${encodeURIComponent(debouncedSearchQuery.trim())}&limit=50`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to search products');
        }

        setProducts(data.products || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to search products');
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    };

    performSearch();
  }, [debouncedSearchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleClear = () => {
    setSearchQuery('');
    router.push('/search');
  };

  return (
    <div className="min-h-screen py-8 md:py-12">
      <div className="container mx-auto px-4 sm:px-6 md:px-12 lg:px-20">
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-serif text-[#3a2e2a] tracking-wide mb-6">
            Search Products
          </h1>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for products..."
                className="w-full pl-12 pr-12 py-4 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-[#47102f] text-lg"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-colors"
                  aria-label="Clear search"
                >
                  <X className="h-5 w-5 text-gray-400" />
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Loading State */}
        {isLoading && (
          <ProductGridSkeleton count={8} />
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="text-center py-20">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => router.push('/search')}
              className="text-[#47102f] hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Results */}
        {!isLoading && !error && (
          <>
            {query ? (
              <>
                <div className="mb-6">
                  <p className="text-gray-600 font-jost">
                    {products.length > 0
                      ? `Found ${products.length} product${products.length !== 1 ? 's' : ''} for "${query}"`
                      : `No products found for "${query}"`
                    }
                  </p>
                </div>

                {products.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                    {products.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20">
                    <p className="text-gray-600 mb-4 font-jost">
                      We couldn't find any products matching your search.
                    </p>
                    <p className="text-gray-500 text-sm font-jost">
                      Try different keywords or browse our{' '}
                      <a href="/shop" className="text-[#47102f] hover:underline">
                        shop
                      </a>
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20">
                <Search className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 font-jost text-lg mb-2">
                  Start searching for products
                </p>
                <p className="text-gray-500 text-sm font-jost">
                  Enter a search term above to find products
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#fef9f4] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#47102f] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading search...</p>
        </div>
      </div>
    }>
      <SearchPageContent />
    </Suspense>
  );
}

