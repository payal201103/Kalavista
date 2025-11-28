import { NextRequest, NextResponse } from 'next/server';
import { getProducts } from '@/lib/shopify/products';
import { getCollections } from '@/lib/shopify/collections';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q') || '';

    if (!query.trim() || query.length < 2) {
      return NextResponse.json({ suggestions: [] });
    }

    const suggestions: string[] = [];
    const searchLower = query.toLowerCase().trim();

    // Get product suggestions (product titles)
    try {
      const { products } = await getProducts({
        first: 5,
        query: query.trim(),
        sortKey: { key: 'RELEVANCE', reverse: false },
      });

      products.forEach((product) => {
        if (product.title.toLowerCase().includes(searchLower)) {
          suggestions.push(product.title);
        }
      });
    } catch (error) {
      console.error('Error fetching product suggestions:', error);
    }

    // Get collection suggestions
    try {
      const collections = await getCollections(20);
      collections.forEach((collection) => {
        if (
          collection.title.toLowerCase().includes(searchLower) &&
          !suggestions.includes(collection.title)
        ) {
          suggestions.push(collection.title);
        }
      });
    } catch (error) {
      console.error('Error fetching collection suggestions:', error);
    }

    // Remove duplicates and limit to 8 suggestions
    const uniqueSuggestions = Array.from(new Set(suggestions)).slice(0, 8);

    return NextResponse.json({ suggestions: uniqueSuggestions });
  } catch (error) {
    console.error('Suggestions error:', error);
    return NextResponse.json({ suggestions: [] }, { status: 500 });
  }
}

