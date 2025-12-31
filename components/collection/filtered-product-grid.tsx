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
  const productTypeFilter = searchParams.get('productType')?.split(',').filter(Boolean) || [];
  const vendorFilter = searchParams.get('vendor')?.split(',').filter(Boolean) || [];
  const priceMin = parseFloat(searchParams.get('priceMin') || '0');
  const priceMax = parseFloat(searchParams.get('priceMax') || 'Infinity');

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

  return (
    <>
      {showCount && (
        <div className="mb-6">
          <p className="text-sm text-muted-foreground">
            Showing {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
            {filteredProducts.length !== products.length && (
              <span className="text-xs text-muted-foreground ml-1">
                (filtered from {products.length} total)
              </span>
            )}
          </p>
        </div>
      )}
      <ProductGrid products={filteredProducts} />
    </>
  );
}

export default function FilteredProductGridContent({ products, showCount = true }: FilteredProductGridProps) {
  return (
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
  );
}