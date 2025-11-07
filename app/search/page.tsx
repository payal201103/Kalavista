import { Suspense } from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { searchProducts } from '@/lib/shopify/products';
import ProductGrid from '@/components/product/product-grid';
import { ProductGridSkeleton } from '@/components/ui/loading-skeleton';
import { Button } from '@/components/ui/button';

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
  }>;
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const { q } = await searchParams;
  const query = q?.trim() || '';
  return {
    title: query ? `Search results for "${query}"` : 'Search Products',
    description: query ? `Find products matching "${query}" in our store` : 'Search for products in our store',
  };
}

async function SearchResults({ query, page }: { query: string; page: number }) {
  try {
    const limit = 20;
    const { products, pageInfo } = await searchProducts(query, limit);

    if (!products || products.length === 0) {
      return (
        <div className="text-center py-12 space-y-4">
          <h2 className="text-2xl font-semibold">No results found</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            We couldn't find any products matching "{query}". Try adjusting your search terms or browse our collections.
          </p>
          <div className="flex gap-4 justify-center mt-6">
            <Button variant="outline" asChild>
              <Link href="/collections">Browse Collections</Link>
            </Button>
            <Button asChild>
              <Link href="/">Back to Home</Link>
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <h1 className="text-2xl font-bold">Search Results for "{query}"</h1>
          <p className="text-muted-foreground">
            {products.length} product{products.length !== 1 ? 's' : ''} found
          </p>
        </div>
        <ProductGrid products={products} />
        {pageInfo.hasNextPage && (
          <div className="text-center py-4">
            <p className="text-muted-foreground">
              Showing {products.length} products. More results available.
            </p>
          </div>
        )}
      </div>
    );
  } catch (error) {
    console.error('Error searching products:', error);
    return (
      <div className="text-center py-12 space-y-4">
        <h2 className="text-2xl font-semibold">Search Error</h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          There was an error performing your search. Please try again or contact support.
        </p>
        <Button asChild variant="outline">
          <Link href="/search">Try Again</Link>
        </Button>
      </div>
    );
  }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q, page: pageParam } = await searchParams;
  const query = q?.trim() || '';
  const page = parseInt(pageParam || '1', 10);

  if (!query) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto text-center space-y-6">
          <h1 className="text-3xl font-bold">Search Products</h1>
          <p className="text-muted-foreground">
            Discover amazing products by searching for what you need.
          </p>
          <div className="max-w-md mx-auto">
            <form method="get" action="/search" className="flex w-full">
              <input
                type="search"
                name="q"
                placeholder="What are you looking for?"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 rounded-r-none"
                autoComplete="off"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 rounded-l-none"
              >
                Search
              </button>
            </form>
          </div>
          <div className="pt-8">
            <h2 className="text-lg font-semibold mb-4">Popular Searches</h2>
            <div className="flex flex-wrap gap-2 justify-center">
              {['shirts', 'dresses', 'shoes', 'jackets', 'accessories'].map(term => (
                <Button key={term} variant="outline" size="sm" asChild className="capitalize">
                  <Link href={`/search?q=${encodeURIComponent(term)}`}>{term}</Link>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="h-8 w-64 bg-muted rounded animate-pulse" />
              <div className="h-6 w-32 bg-muted rounded animate-pulse" />
            </div>
            <ProductGridSkeleton count={8} />
          </div>
        }
      >
        <SearchResults query={query} page={page} />
      </Suspense>
    </div>
  );
}