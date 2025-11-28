import { NextRequest, NextResponse } from 'next/server';
import { getProducts } from '@/lib/shopify/products';
import { getCollections } from '@/lib/shopify/collections';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q') || '';
    const limit = parseInt(searchParams.get('limit') || '50');
    const type = searchParams.get('type'); // 'products', 'collections', or 'all'

    if (!query.trim()) {
      return NextResponse.json({
        products: [],
        collections: [],
        total: 0,
      });
    }

    const results: {
      products: any[];
      collections: any[];
      total: number;
    } = {
      products: [],
      collections: [],
      total: 0,
    };

    // Search products
    if (!type || type === 'products' || type === 'all') {
      try {
        const { products } = await getProducts({
          first: limit,
          query: query.trim(),
          sortKey: { key: 'RELEVANCE', reverse: false },
        });
        results.products = products;
      } catch (error) {
        console.error('Error searching products:', error);
      }
    }

    // Search collections
    if (!type || type === 'collections' || type === 'all') {
      try {
        const collections = await getCollections(100);
        // Filter collections by title or handle
        const searchLower = query.toLowerCase().trim();
        const filteredCollections = collections
          .filter((collection) => {
            const titleMatch = collection.title.toLowerCase().includes(searchLower);
            const handleMatch = collection.handle.toLowerCase().includes(searchLower);
            const descriptionMatch = collection.description?.toLowerCase().includes(searchLower);
            return titleMatch || handleMatch || descriptionMatch;
          })
          .slice(0, 10); // Limit to 10 collections

        results.collections = filteredCollections.map((collection) => ({
          id: collection.id,
          title: collection.title,
          handle: collection.handle,
          description: collection.description,
          image: collection.image,
        }));
      } catch (error) {
        console.error('Error searching collections:', error);
      }
    }

    results.total = results.products.length + results.collections.length;

    return NextResponse.json(results);
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Failed to perform search', products: [], collections: [], total: 0 },
      { status: 500 }
    );
  }
}

