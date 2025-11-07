import { Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Metadata } from 'next';
import { getCollections } from '@/lib/shopify/collections';
import { Card, CardContent } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Collections | My Store',
  description: 'Browse our curated collections of products',
};

async function CollectionsContent() {
  try {
    const collections = await getCollections(50); // Get up to 50 collections

    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Collections</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover our carefully curated collections featuring the best products organized by theme, style, and occasion.
          </p>
        </div>

        {collections.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No collections found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((collection) => (
              <Link key={collection.id} href={`/collections/${collection.handle}`}>
                <Card className="group overflow-hidden hover:shadow-lg transition-shadow duration-300">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {collection.image ? (
                      <Image
                        src={collection.image.url}
                        alt={collection.image.altText || collection.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                        <span className="text-gray-400 text-lg font-medium">{collection.title}</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300" />
                  </div>
                  <CardContent className="p-6">
                    <h2 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors">
                      {collection.title}
                    </h2>
                    {collection.description && (
                      <p className="text-muted-foreground text-sm line-clamp-2">
                        {collection.description}
                      </p>
                    )}
                    <div className="mt-4 flex items-center text-sm text-muted-foreground">
                      <span>View Collection →</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  } catch (error) {
    console.error('Error loading collections:', error);
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Collections</h1>
          <p className="text-muted-foreground">Sorry, we couldn't load the collections at this time.</p>
        </div>
      </div>
    );
  }
}

export default async function CollectionsPage() {
  return (
    <Suspense fallback={<div className="animate-pulse rounded-md bg-muted w-full h-[500px]" />}>
      <CollectionsContent />
    </Suspense>
  );
}
