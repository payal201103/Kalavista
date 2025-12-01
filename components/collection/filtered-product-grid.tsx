'use client';

import { Suspense, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductGrid from '@/components/product/product-grid';
import { ShopifyProduct } from '@/types/shopify';

interface FilteredProductGridProps {
  products: ShopifyProduct[];
  showCount?: boolean;
}

function FilteredProductGrid({ products, showCount = true }: FilteredProductGridProps) {
  const searchParams = useSearchParams();
  const availableFilter = searchParams.get('available') === 'true';

  const filteredProducts = useMemo(() => {
    if (!availableFilter) {
      return products;
    }

    // Filter products that have at least one variant in stock
    return products.filter((product) => {
      const variantEdges = product?.variants?.edges || [];
      const hasAvailableVariant = variantEdges.some(({ node }) => {
        if (!node.availableForSale) return false;
        if (typeof node.quantityAvailable === 'number') {
          return node.quantityAvailable > 0;
        }
        // If quantityAvailable is not available, check availableForSale
        return node.availableForSale === true;
      });
      return hasAvailableVariant;
    });
  }, [products, availableFilter]);

  return (
    <>
      {showCount && (
        <div className="mb-6">
          <p className="text-sm text-muted-foreground">
            Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
            {availableFilter && filteredProducts.length !== products.length && (
              <span className="text-xs text-muted-foreground"> (filtered from {products.length} total)</span>
            )}
          </p>
        </div>
      )}
      <ProductGrid products={filteredProducts} />
    </>
  );
}

export default function FilteredProductGridContent({ products, showCount = true }: FilteredProductGridProps) {
  return(
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse">
          <div className="h-10 bg-gray-200 rounded w-64 mb-4"></div>
          <div className="h-6 bg-gray-200 rounded w-96 animate-pulse"></div>
        </div>
      </div>
    }>
      <FilteredProductGrid products={products} showCount={showCount} />
    </Suspense>
  )
}