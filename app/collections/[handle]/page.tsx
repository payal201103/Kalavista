import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Metadata } from 'next';
import { getCollection } from '@/lib/shopify/collections';
import FilteredProductGrid from '@/components/collection/filtered-product-grid';
import CollectionFilters from '@/components/collection/collection-filters';
import CollectionHeader from '@/components/collection/collection-header';
import { ProductDetailSkeleton } from '@/components/ui/loading-skeleton';
import { Ban } from 'lucide-react';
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
    const page = parseInt(pageSearchParams?.page || '1');
    const first = 20;
    const after = page > 1 ? btoa(`arrayconnection:${(page - 1) * first - 1}`) : undefined;
    const filters: any[] = [];

    if (pageSearchParams?.priceMin || pageSearchParams?.priceMax) {
      const priceFilter: any = { price: {} };
      if (pageSearchParams?.priceMin) {
        priceFilter.price.min = parseFloat(pageSearchParams.priceMin);
      }
      if (pageSearchParams?.priceMax) {
        priceFilter.price.max = parseFloat(pageSearchParams.priceMax);
      }
      filters.push(priceFilter);
    }

    if (pageSearchParams?.productType) {
      filters.push({ productType: pageSearchParams.productType });
    }

    if (pageSearchParams?.vendor) {
      filters.push({ productVendor: pageSearchParams.vendor });
    }

    if (pageSearchParams?.collectionHandle) {
      filters.push({ collectionHandle: pageSearchParams.collectionHandle });
    }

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
      default: sortKeyParsed = { key: 'CREATED', reverse: true };
        break;
    }

    // CRITICAL FIX: Fetch the full, unfiltered collection for the filters sidebar
    // This ensures the filter options (price range, vendors, product types) are always complete
    const fullCollection = await getCollection({
      handle: pageParams.handle,
      first: 250, // Fetch more products to get all filter options
    });

    // Fetch the filtered collection for display
    const filteredCollection = await getCollection({
      handle: pageParams.handle,
      first,
      after,
      sortKey: sortKeyParsed,
      filters: filters.length > 0 ? filters : undefined,
    });

    if (!filteredCollection || !fullCollection) {
      notFound();
    }

    return (
      <div>
        {/* <CollectionHeader collection={filteredCollection} /> */}
        <Banner />
        <div className="lg:mx-20 px-4 py-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters Sidebar - Uses FULL collection for filter options */}
            <aside className="flex-shrink-0">
              <CollectionFilters collection={fullCollection} />
            </aside>

            {/* Products Grid - Shows FILTERED products */}
            <main className="flex-1">
              <FilteredProductGrid products={filteredCollection.products} />

              {/* Pagination could be added here */}
              {filteredCollection.pageInfo?.hasNextPage && (
                <div className="mt-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    Load more products functionality can be added here
                  </p>
                </div>
              )}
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