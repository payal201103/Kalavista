'use client';

import { Suspense, useMemo, useState, useEffect } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import ProductGrid from '@/components/product/product-grid';
import { ShopifyProduct } from '@/types/shopify';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface FilteredProductGridProps {
  products: ShopifyProduct[];
  showCount?: boolean;
}

function FilteredProductGrid({ products, showCount = true }: FilteredProductGridProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const availableFilter = searchParams.get('available') === 'true';
  const productTypeFilter = searchParams.get('productType')?.split(',').filter(Boolean) || [];
  const vendorFilter = searchParams.get('vendor')?.split(',').filter(Boolean) || [];
  const priceMin = parseFloat(searchParams.get('priceMin') || '0');
  const priceMax = parseFloat(searchParams.get('priceMax') || 'Infinity');

  // Get current page from URL, default to 1
  const pageFromUrl = parseInt(searchParams.get('page') || '1');
  const [currentPage, setCurrentPage] = useState(pageFromUrl);
  const itemsPerPage = 9;

  // Sync URL page param with state
  useEffect(() => {
    setCurrentPage(pageFromUrl);
  }, [pageFromUrl]);

  const filteredProducts = useMemo(() => {
    let filtered = [...products];

    // Filter by availability
    if (availableFilter) {
      filtered = filtered.filter((product) => {
        const variantEdges = product?.variants?.edges || [];
        const hasAvailableVariant = variantEdges.some(({ node }) => {
          if (!node.availableForSale) return false;
          if (typeof node.quantityAvailable === 'number') {
            return node.quantityAvailable > 0;
          }
          return node.availableForSale === true;
        });
        return hasAvailableVariant;
      });
    }

    // Filter by product type
    if (productTypeFilter.length > 0) {
      filtered = filtered.filter((product) =>
        product.productType && productTypeFilter.includes(product.productType)
      );
    }

    // Filter by vendor
    if (vendorFilter.length > 0) {
      filtered = filtered.filter((product) =>
        product.vendor && vendorFilter.includes(product.vendor)
      );
    }

    // Filter by price range
    if (priceMin > 0 || priceMax < Infinity) {
      filtered = filtered.filter((product) => {
        const price = parseFloat(product.priceRange?.minVariantPrice?.amount || '0');
        return price >= priceMin && price <= priceMax;
      });
    }

    return filtered;
  }, [products, availableFilter, productTypeFilter, vendorFilter, priceMin, priceMax]);

  // Calculate pagination
  const { totalPages, currentProducts } = useMemo(() => {
    const total = Math.ceil(filteredProducts.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const current = filteredProducts.slice(startIndex, endIndex);

    // If current page exceeds total pages (can happen after filtering), reset to page 1
    if (currentPage > total && total > 0) {
      return { totalPages: total, currentProducts: filteredProducts.slice(0, itemsPerPage) };
    }

    return { totalPages: total, currentProducts: current };
  }, [filteredProducts, currentPage, itemsPerPage]);

  // Update URL when page changes
  const updatePage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());

    if (page === 1) {
      params.delete('page'); // Remove page param for page 1 (cleaner URLs)
    } else {
      params.set('page', page.toString());
    }

    // Update URL without page reload
    router.push(`${pathname}?${params.toString()}`, { scroll: false });

    // Scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      updatePage(page);
    }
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

  // Reset to page 1 when filters change
  useEffect(() => {
    const filterHash = JSON.stringify({
      availableFilter,
      productTypeFilter,
      vendorFilter,
      priceMin,
      priceMax
    });

    // Only reset if we're not already on page 1
    if (currentPage !== 1) {
      updatePage(1);
    }
  }, [availableFilter, productTypeFilter, vendorFilter, priceMin, priceMax]);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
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

  return (
    <>
      {showCount && (
        <div className="mb-6">
          <p className="text-sm text-muted-foreground">
            Showing {(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, filteredProducts.length)} of {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
            {filteredProducts.length !== products.length && (
              <span className="text-xs text-muted-foreground ml-1">
                (filtered from {products.length} total)
              </span>
            )}
          </p>
        </div>
      )}

      <ProductGrid products={currentProducts} />

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-8 flex-wrap">
          <Button
            variant="outline"
            size="icon"
            onClick={goToPrevious}
            disabled={currentPage === 1}
            className="rounded-full"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {getPageNumbers().map((page, index) => (
            page === '...' ? (
              <span key={`ellipsis-${index}`} className="px-2 text-muted-foreground">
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
                aria-label={`Go to page ${page}`}
                aria-current={currentPage === page ? 'page' : undefined}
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
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </>
  );
}

export default function FilteredProductGridContent({ products, showCount = true }: FilteredProductGridProps) {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">
          <div className="h-10 bg-gray-200 rounded w-64 mb-4"></div>
          <div className="h-6 bg-gray-200 rounded w-96"></div>
        </div>
      </div>
    }>
      <FilteredProductGrid products={products} showCount={showCount} />
    </Suspense>
  );
}