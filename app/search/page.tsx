'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, X, Package, FolderOpen } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ShopifyProduct } from '@/types/shopify';
import { useDebounce } from '@/hooks/use-debounce';
import ProductCard from '@/components/product/product-card';
import { ProductGridSkeleton } from '@/components/ui/loading-skeleton';
import Link from 'next/link';
import Image from 'next/image';

interface SearchResults {
  products: ShopifyProduct[];
  collections: Array<{
    id: string;
    title: string;
    handle: string;
    description?: string;
    image?: {
      url: string;
      altText?: string;
    };
  }>;
  total: number;
}

function SearchPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = searchParams.get('q') || '';

  const [searchQuery, setSearchQuery] = useState(query);
  const [results, setResults] = useState<SearchResults>({
    products: [],
    collections: [],
    total: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    setSearchQuery(query);
  }, [query]);

  useEffect(() => {
    const performSearch = async () => {
      if (!debouncedSearchQuery.trim()) {
        setResults({ products: [], collections: [], total: 0 });
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(debouncedSearchQuery.trim())}&limit=50&type=all`
        );
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Failed to search');
        }

        setResults({
          products: data.products || [],
          collections: data.collections || [],
          total: data.total || 0,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to search');
        setResults({ products: [], collections: [], total: 0 });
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
            Search
          </h1>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for products, collections..."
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
          <div>
          <ProductGridSkeleton count={8} />
          </div>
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
                {/* Results Summary */}
                <div className="mb-6">
                  <p className="text-gray-600 font-jost">
                    {results.total > 0
                      ? `Found ${results.total} result${results.total !== 1 ? 's' : ''} for "${query}"`
                      : `No results found for "${query}"`
                    }
                  </p>
                </div>

                {results.total > 0 ? (
                  <div className="space-y-12">
                    {/* Collections Section */}
                    {results.collections.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-6">
                          <FolderOpen className="w-5 h-5 text-gray-600" />
                          <h2 className="text-2xl font-semibold text-gray-900">
                            Collections ({results.collections.length})
                          </h2>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                          {results.collections.map((collection) => (
                            <Link
                              key={collection.id}
                              href={`/collections/${collection.handle}`}
                              className="group"
                            >
                              <div className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                {collection.image ? (
                                  <div className="relative w-full aspect-square overflow-hidden bg-gray-100">
                                    <Image
                                      src={collection.image.url}
                                      alt={collection.image.altText || collection.title}
                                      fill
                                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                  </div>
                                ) : (
                                  <div className="w-full aspect-square bg-gray-200 flex items-center justify-center">
                                    <FolderOpen className="w-12 h-12 text-gray-400" />
                                  </div>
                                )}
                                <div className="p-4">
                                  <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-[#323232] transition-colors line-clamp-2">
                                    {collection.title}
                                  </h3>
                                  {collection.description && (
                                    <p className="text-sm text-gray-500 line-clamp-2">
                                      {collection.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Products Section */}
                    {results.products.length > 0 && (
                      <div>
                        <div className="flex items-center gap-2 mb-6">
                          <Package className="w-5 h-5 text-gray-600" />
                          <h2 className="text-2xl font-semibold text-gray-900">
                            Products ({results.products.length})
                          </h2>
                        </div>
                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                          {results.products.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-20">
                    <Search className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4 font-jost text-lg">
                      We couldn't find any results matching your search.
                    </p>
                    <p className="text-gray-500 text-sm font-jost">
                      Try different keywords or browse our{' '}
                      <Link href="/shop" className="text-[#47102f] hover:underline">
                        shop
                      </Link>
                      {' '}or{' '}
                      <Link href="/collections" className="text-[#47102f] hover:underline">
                        collections
                      </Link>
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20">
                <Search className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 font-jost text-lg mb-2">
                  Start searching for products and collections
                </p>
                <p className="text-gray-500 text-sm font-jost">
                  Enter a search term above to find products and collections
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
    <Suspense
      fallback={
      <div className="min-h-screen bg-[#fef9f4] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#47102f] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading search...</p>
        </div>
      </div>
      }
    >
      <SearchPageContent />
    </Suspense>
  );
}
