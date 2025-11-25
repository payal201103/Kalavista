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
          const collections = await getCollections(50);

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
                    <Link
                      key={collection.id}
                      href={`/collections/${collection.handle}`}
                    >
                      <Card className="group relative overflow-hidden rounded-2xl bg-black shadow-md hover:shadow-xl transition-all duration-300 cursor-pointer h-96">

                        {/* IMAGE */}
                        <div className="relative w-full h-full">
                          {collection.image && (
                            <Image
                              src={collection.image.url}
                              alt={collection.image.altText || collection.title}
                              fill
                              className="object-cover object-center transition duration-300"
                            />
                          )}
                        </div>

                        {/* TEXT */}
                        <div className="absolute bottom-4 left-4 text-white z-10">
                          <h2 className="text-xl font-bold tracking-wide">{collection.title}</h2>
                          <span className="text-sm opacity-80">Shop Now</span>
                        </div>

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
