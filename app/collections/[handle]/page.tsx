import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Metadata } from 'next';
import { getCollection } from '@/lib/shopify/collections';
import FilteredProductGrid from '@/components/collection/filtered-product-grid';
import CollectionFilters from '@/components/collection/collection-filters';
import CollectionHeader from '@/components/collection/collection-header';
import { ProductDetailSkeleton } from '@/components/ui/loading-skeleton';
import Banner from '@/components/Banner';

// Use dynamic rendering to avoid build-time API calls
export const dynamic = 'force-dynamic';

interface CollectionPageProps {
  params: Promise<{
    handle: string;
  }>;
  searchParams?: Promise<{
    sort?: string;
    page?: string;
    priceMin?: string;
    priceMax?: string;
    productType?: string;
    vendor?: string;
    available?: string;
    collectionHandle?: string;
  }>;
}

export async function generateMetadata({ params }: { params: Promise<{ handle: string }> }): Promise<Metadata> {
  try {
    const pageParams = await params;
    const collection = await getCollection({ handle: pageParams.handle });
    const storeName = 'Kalavista';

    if (!collection) {
      return {
        title: 'Collection Not Found',
      };
    }

    return {
      title: `${collection.title} | ${storeName}`,
      description: collection.description || `Shop ${collection.title} collection at ${storeName}`,
      openGraph: {
        title: collection.title,
        description: collection.description || '',
        images: collection.image ? [
          {
            url: collection.image.url,
            width: collection.image.width,
            height: collection.image.height,
            alt: collection.image.altText || collection.title,
          }
        ] : [],
      },
    };
  } catch (error) {
    return {
      title: 'Collection Not Found',
    };
  }
}

async function CollectionContent({ params, searchParams }: CollectionPageProps) {
  try {
    const pageParams = await params;
    const pageSearchParams = await searchParams;

    const sortKey = pageSearchParams?.sort || 'CREATED_NEW_OLD';

    // Parse sort key
    let sortKeyParsed: any = { key: 'CREATED', reverse: true };
    switch (sortKey) {
      case 'PRICE_LOW_HIGH':
        sortKeyParsed = { key: 'PRICE', reverse: false };
        break;
      case 'PRICE_HIGH_LOW':
        sortKeyParsed = { key: 'PRICE', reverse: true };
        break;
      case 'TITLE_A_Z':
        sortKeyParsed = { key: 'TITLE', reverse: false };
        break;
      case 'TITLE_Z_A':
        sortKeyParsed = { key: 'TITLE', reverse: true };
        break;
      case 'BEST_SELLING':
        sortKeyParsed = { key: 'BEST_SELLING', reverse: false };
        break;
      case 'CREATED_NEW_OLD':
        sortKeyParsed = { key: 'CREATED', reverse: true };
        break;
      case 'CREATED_OLD_NEW':
        sortKeyParsed = { key: 'CREATED', reverse: false };
        break;
      case 'RELEVANCE':
        sortKeyParsed = { key: 'RELEVANCE', reverse: false };
        break;
      default:
        sortKeyParsed = { key: 'CREATED', reverse: true };
        break;
    }

    const collection = await getCollection({
      handle: pageParams.handle,
      first: 250, // Fetch all products (Shopify max is typically 250)
      sortKey: sortKeyParsed,
    });

    if (!collection) {
      notFound();
    }

    return (
      <div>
        <Banner />
        <div className="lg:mx-20 px-4 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters Sidebar */}
            <aside className="flex-shrink-0">
              <CollectionFilters collection={collection} />
            </aside>

            {/* Products Grid with Client-Side Pagination */}
            <main className="flex-1">
              <FilteredProductGrid
                products={collection.products}
                handle={pageParams.handle}
              />
            </main>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('Error loading collection:', error);
    notFound();
  }
}

export default async function CollectionPage({ params, searchParams }: CollectionPageProps) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <CollectionContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}