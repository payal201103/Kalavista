'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import ProductFilters, { FilterState } from '@/components/ProductFilters';
import { getProducts } from '@/lib/shopify/products';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '@/components/product/product-card';
import { ShopifyProduct } from '@/types/shopify';

export default function ProductsContent() {
  const searchParams = useSearchParams();
  const minPriceParam = searchParams.get('minPrice');
  const maxPriceParam = searchParams.get('maxPrice');
  const hasBudgetFilter = minPriceParam && maxPriceParam;

  const [products, setProducts] = useState<ShopifyProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [collections, setCollections] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState(10000);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 9;

  const [filters, setFilters] = useState<FilterState>({
    inStockOnly: false,
    priceRange: [0, 10000],
    collections: [],
    onlyKids: false,
    adults: false,
  });

  // Load products
  useEffect(() => {
    async function loadProducts() {
      try {
        const { products: fetchedProducts } = await getProducts({ first: 20 });
        setProducts(fetchedProducts);

        // Extract unique collections from vendors
        const uniqueCollections = Array.from(
          new Set(fetchedProducts.map((p) => p.vendor || 'Marvel').filter(Boolean))
        );
        setCollections(uniqueCollections);

        // Calculate max price
        const prices = fetchedProducts.map((p) =>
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

    loadProducts();
  }, [minPriceParam, maxPriceParam, hasBudgetFilter]);

  const filteredProducts = useMemo(() => {
    let filtered = [...products];

    // In stock filter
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

    // Price range filter
    filtered = filtered.filter((p) => {
      const price = parseFloat(p.priceRange.minVariantPrice.amount);
      return price >= filters.priceRange[0] && price <= filters.priceRange[1];
    });

    // Collection filter
    if (filters.collections.length > 0) {
      filtered = filtered.filter((p) =>
        filters.collections.includes(p.vendor || 'Marvel')
      );
    }

    // Kids/Adults filter
    if (filters.onlyKids) {
      filtered = filtered.filter(
        (p) => p.tags?.some((tag) => tag.toLowerCase().includes('kids')) || false
      );
    }

    if (filters.adults) {
      filtered = filtered.filter(
        (p) => p.tags?.some((tag) => tag.toLowerCase().includes('adult')) || false
      );
    }

    return filtered;
  }, [filters, products]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters]);

  // Memoize pagination calculations
  const { totalPages, currentProducts } = useMemo(() => {
    const total = Math.ceil(filteredProducts.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const current = filteredProducts.slice(startIndex, endIndex);
    return { totalPages: total, currentProducts: current };
  }, [filteredProducts, currentPage, itemsPerPage]);

  // Pagination handlers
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

  // Generate page numbers to display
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-96 bg-gray-200 rounded animate-pulse"></div>
              ))}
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
      {/* Budget Filter Badge */}
      {hasBudgetFilter && (
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 bg-[#323232] text-white px-4 py-2 rounded-full font-comicNeue">
            <span>Products: ₹{minPriceParam} - ₹{maxPriceParam}</span>
            <Link href="/products" className="ml-2 hover:text-gray-300">
              ✕
            </Link>
          </div>
        </div>
      )}

      {/* Active Filters Display */}
      {(filters.collections.length > 0 || filters.onlyKids || filters.adults) && (
        <div className="mb-6 flex flex-wrap gap-2">
          {filters.collections.map((collection) => (
            <div
              key={collection}
              className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
            >
              <span>{collection}</span>
              <button
                onClick={() => {
                  const newCollections = filters.collections.filter(c => c !== collection);
                  setFilters(prev => ({ ...prev, collections: newCollections }));
                }}
                className="hover:text-blue-600"
              >
                ✕
              </button>
            </div>
          ))}
          {filters.onlyKids && (
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
              <span>Kids Only</span>
              <button
                onClick={() => setFilters(prev => ({ ...prev, onlyKids: false }))}
                className="hover:text-green-600"
              >
                ✕
              </button>
            </div>
          )}
          {filters.adults && (
            <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">
              <span>Adults Only</span>
              <button
                onClick={() => setFilters(prev => ({ ...prev, adults: false }))}
                className="hover:text-purple-600"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-4">
            <ProductFilters
              filters={filters}
              onFilterChange={setFilters}
              collections={collections}
              maxPrice={maxPrice}
            />
          </div>
        </div>

        {/* Products Grid */}
        <div className="lg:col-span-3">
          {filteredProducts.length === 0 ? (
            <div className="text-center py-16">
              <h2 className="text-2xl font-bold mb-4">No products found</h2>
              <p className="text-muted-foreground mb-4">
                Try adjusting your filters to see more products.
              </p>
              {hasBudgetFilter && (
                <Button asChild>
                  <Link href="/products">Clear Budget Filter</Link>
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Results Count */}
              <div className="mb-6 flex justify-between items-center">
                <p className="text-sm text-muted-foreground">
                  Showing {(currentPage - 1) * itemsPerPage + 1}-
                  {Math.min(currentPage * itemsPerPage, filteredProducts.length)} of {filteredProducts.length} products
                </p>
              </div>

              {/* Products Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {currentProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-8">
                  {/* Previous Button */}
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={goToPrevious}
                    disabled={currentPage === 1}
                    className="rounded-full"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>

                  {/* Page Numbers */}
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

                  {/* Next Button */}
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