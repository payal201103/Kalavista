'use client';

import { useState, useEffect, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import ProductFilters, { FilterState } from '@/components/ProductFilters';
import { getProducts } from '@/lib/shopify/products';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '@/components/product/product-card';
import { ShopifyProduct } from '@/types/shopify';
import { getCollections } from '@/lib/shopify/collections';

function ProductsContent() {
  const searchParams = useSearchParams();
  const minPriceParam = searchParams.get('minPrice');
  const maxPriceParam = searchParams.get('maxPrice');
  const hasBudgetFilter = minPriceParam && maxPriceParam;

  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [collections, setCollections] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(800);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  const [filters, setFilters] = useState<FilterState>({
    inStockOnly: false,
    priceRange: [0, 800],
    collections: [],
    sortBy: 'CREATED_NEW_OLD',
  });

  useEffect(() => {
    async function loadAllProducts() {
      try {
        let allProducts: ShopifyProduct[] = [];
        let hasNextPage = true;
        let cursor: string | undefined = undefined;
        const batchSize = 100; // Fetch 100 products at a time (max allowed by Shopify)

        // Keep fetching until we have all products
        while (hasNextPage) {
          const { products: fetchedProducts, pageInfo } = await getProducts({
            first: batchSize,
            after: cursor
          });

          allProducts = [...allProducts, ...fetchedProducts];
          hasNextPage = pageInfo?.hasNextPage || false;
          cursor = pageInfo?.endCursor;

          // Optional: Update UI progressively as products load
          setProducts([...allProducts]);
        }

        console.log(`Loaded ${allProducts.length} total products`);
        setProducts(allProducts);

        const collections = await getCollections(100);
        const collectionNames = collections.map((col) => col.title);
        setCollections(collectionNames);

        // Calculate max price
        const prices = allProducts.map((p) =>
          parseFloat(p.priceRange.minVariantPrice.amount)
        );
        const max = Math.max(...prices);
        setMaxPrice(Math.ceil(max));

        // Set initial filter based on URL parameters
        if (hasBudgetFilter) {
          const urlMinPrice = parseInt(minPriceParam);
          const urlMaxPrice = parseInt(maxPriceParam);
          setFilters((prev) => ({
            ...prev,
            priceRange: [urlMinPrice, urlMaxPrice]
          }));
        } else {
          setFilters((prev) => ({
            ...prev,
            priceRange: [0, Math.ceil(max)]
          }));
        }

        setLoading(false);
      } catch (err) {
        console.error('Error loading products:', err);
        setError(true);
        setLoading(false);
      }
    }

    loadAllProducts();
  }, [minPriceParam, maxPriceParam, hasBudgetFilter]);

  const filteredAndSortedProducts = useMemo(() => {
    let filtered = [...products];

    // Apply availability filter
    if (filters.inStockOnly) {
      filtered = filtered.filter((p) => {
        const variantEdges = p?.variants?.edges || [];
        const firstAvailableVariant = variantEdges.find(({ node }) => {
          if (!node.availableForSale) return false;
          if (typeof node.quantityAvailable === 'number') {
            return node.quantityAvailable > 0;
          }
          return true;
        });
        return Boolean(firstAvailableVariant);
      });
    }

    // Apply price range filter
    filtered = filtered.filter((p) => {
      const price = parseFloat(p.priceRange.minVariantPrice.amount);
      return price >= filters.priceRange[0] && price <= filters.priceRange[1];
    });

    // Apply collection filter
    if (filters.collections.length > 0) {
      filtered = filtered.filter((p) => {
        const productCollections = p.collections?.edges?.map(edge => edge.node.title) || [];
        return filters.collections.some(selectedCollection =>
          productCollections.includes(selectedCollection)
        );
      });
    }

    // Apply sorting
    const sortOptions = (filters.sortBy || 'CREATED_NEW_OLD').split(',').filter(Boolean);
    const primarySort = sortOptions[0] || 'CREATED_NEW_OLD';

    filtered.sort((a, b) => {
      switch (primarySort) {
        case 'CREATED_NEW_OLD':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

        case 'CREATED_OLD_NEW':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();

        case 'PRICE_LOW_HIGH':
          return parseFloat(a.priceRange.minVariantPrice.amount) - parseFloat(b.priceRange.minVariantPrice.amount);

        case 'PRICE_HIGH_LOW':
          return parseFloat(b.priceRange.minVariantPrice.amount) - parseFloat(a.priceRange.minVariantPrice.amount);

        case 'TITLE_A_Z':
          return a.title.localeCompare(b.title);

        case 'TITLE_Z_A':
          return b.title.localeCompare(a.title);

        case 'BEST_SELLING':
          // If you have sales data, use it here
          // For now, just maintain current order
          return 0;

        case 'RELEVANCE':
          // Implement relevance logic if needed
          return 0;

        default:
          return 0;
      }
    });

    return filtered;
  }, [filters, products]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  const { totalPages, currentProducts } = useMemo(() => {
    const total = Math.ceil(filteredAndSortedProducts.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const current = filteredAndSortedProducts.slice(startIndex, endIndex);
    return { totalPages: total, currentProducts: current };
  }, [filteredAndSortedProducts, currentPage, itemsPerPage]);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToPrevious = () => {
    if (currentPage > 1) {
      goToPage(currentPage - 1);
    }
  };

  const goToNext = () => {
    if (currentPage < totalPages) {
      goToPage(currentPage + 1);
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('...');
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="h-10 bg-gray-200 rounded w-64 mb-4 animate-pulse"></div>
          <div className="h-6 bg-gray-200 rounded w-96 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <div className="h-96 bg-gray-200 rounded animate-pulse"></div>
          </div>
          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-96 bg-gray-200 rounded animate-pulse"></div>
              ))}
            </div>
            <div className="text-center mt-4 text-sm text-muted-foreground">
              Loading all products... ({products.length} loaded)
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-bold mb-4">Error Loading Products</h1>
        <p className="text-muted-foreground mb-8">
          There was an error loading products. Please try again later.
        </p>
        <Button asChild>
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="text-3xl font-bold mb-4">No Products Found</h1>
        <p className="text-muted-foreground mb-8">
          We're currently updating our inventory. Please check back soon!
        </p>
        <Button asChild>
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="lg:mx-20 px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1">
          <div className="sticky top-0">
            <ProductFilters
              filters={filters}
              onFilterChange={setFilters}
              collections={collections}
              maxPrice={maxPrice}
            />
          </div>
        </div>

        <div className="lg:col-span-3">
          {filteredAndSortedProducts.length === 0 ? (
            <div className="text-center py-16">
              <h2 className="text-2xl font-bold mb-4">No products found</h2>
              <p className="text-muted-foreground mb-4">
                Try adjusting your filters to see more products.
              </p>
              {hasBudgetFilter && (
                <Button asChild>
                  <Link href="/shop">Clear Budget Filter</Link>
                </Button>
              )}
            </div>
          ) : (
            <>
              <div className='border-b mb-6'>
                {hasBudgetFilter && (
                  <div className="mb-6">
                    <div className="inline-flex items-center gap-2 bg-[#323232] text-white px-4 py-2 rounded-full font-comicNeue">
                      <span>Products: ₹{minPriceParam} - ₹{maxPriceParam}</span>
                      <Link href="/shop" className="ml-2 hover:text-gray-300">
                        ✕
                      </Link>
                    </div>
                  </div>
                )}

                {filters.collections.length > 0 && (
                  <div className="mb-6 flex flex-wrap gap-2">
                    {filters.collections.map((collection) => (
                      <div
                        key={collection}
                        className="inline-flex items-center gap-2 bg-[#323232] text-white px-3 py-1 rounded-full text-sm"
                      >
                        <span>{collection}</span>
                        <button
                          onClick={() => {
                            const newCollections = filters.collections.filter(c => c !== collection);
                            setFilters(prev => ({ ...prev, collections: newCollections }));
                          }}
                          className="hover:text-gray-300"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mb-4 text-sm text-muted-foreground">
                  Showing {currentProducts.length} of {filteredAndSortedProducts.length} products
                  {filteredAndSortedProducts.length !== products.length && ` (${products.length} total)`}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {currentProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-8">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={goToPrevious}
                    disabled={currentPage === 1}
                    className="rounded-full"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>

                  {getPageNumbers().map((page, index) => (
                    page === '...' ? (
                      <span key={`ellipsis-${index}`} className="px-2">
                        ...
                      </span>
                    ) : (
                      <Button
                        key={page}
                        variant={currentPage === page ? "default" : "outline"}
                        onClick={() => goToPage(page as number)}
                        className={`rounded-full min-w-[40px] ${currentPage === page
                          ? 'bg-[#323232] text-white hover:bg-[#323232]/90'
                          : ''
                          }`}
                      >
                        {page}
                      </Button>
                    )
                  ))}

                  <Button
                    variant="outline"
                    size="icon"
                    onClick={goToNext}
                    disabled={currentPage === totalPages}
                    className="rounded-full"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">
          <div className="h-10 bg-gray-200 rounded w-64 mb-4"></div>
          <div className="h-6 bg-gray-200 rounded w-96 animate-pulse"></div>
        </div>
      </div>
    }>
      <ProductsContent />
    </Suspense>
  )
}