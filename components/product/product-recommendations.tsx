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
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          View All Products
        </Link>
      </div>
      <ProductGrid products={products} />
    </section>
  );
}