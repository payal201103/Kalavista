'use client';

import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import ProductGrid from '@/components/product/product-grid';
import PaginationControls from '@/components/pagination/pagination-controls';
import { ShopifyProduct } from '@/types/shopify';
import { usePaginationManager } from '@/hooks/usePaginationManager';

interface FilteredProductGridProps {
  products: ShopifyProduct[];
  handle: string;
  showCount?: boolean;
}

export default function FilteredProductGrid({
  products,
  handle,
  showCount = true
}: FilteredProductGridProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const itemsPerPage = 9;
  const initialPage = parseInt(searchParams.get('page') || '1');

  const {
    currentPage,
    totalPages,
    paginatedItems,
    goToPage,
  } = usePaginationManager({
    items: products,
    pageSize: itemsPerPage,
    onPageChange: (page) => {
      const params = new URLSearchParams(searchParams.toString());
      if (page === 1) {
        params.delete('page');
      } else {
        params.set('page', page.toString());
      }
      router.push(`${pathname}?${params.toString()}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
  });

  return (
    <>

      <ProductGrid products={paginatedItems} />

      {totalPages > 1 && (
        <div className="mt-8">
          <PaginationControls
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={goToPage}
          />
        </div>
      )}
    </>
  );
}