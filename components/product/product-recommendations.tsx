import Link from 'next/link';
import ProductGrid from './product-grid';
import { ShopifyProduct } from '@/types/shopify';

interface ProductRecommendationsProps {
  products: ShopifyProduct[];
}

export default function ProductRecommendations({ products }: ProductRecommendationsProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section>
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold">You Might Also Like</h2>
        <Link 
          href="/collections" 
          className="text-sm bg-[#323232] text-white rounded-lg py-2 px-3 hover:text-foreground transition-colors"
        >
          View All Products
        </Link>
      </div>

      {/* Show only first 4 */}
      <ProductGrid products={products.slice(0, 4)} />
    </section>
  );
}
