import Image from 'next/image';
import { ProcessedCollection } from '@/types/shopify';

interface CollectionHeaderProps {
  collection: ProcessedCollection;
}

export default function CollectionHeader({ collection }: CollectionHeaderProps) {
  return (
    <div className="mb-8">
      {/* Collection Image */}
      {collection.image && (
        <div className="relative w-full h-48 md:h-64 mb-6 overflow-hidden rounded-lg">
          <Image
            src={collection.image.url}
            alt={collection.image.altText || collection.title}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
            <div className="text-center text-white">
              <h1 className="text-3xl md:text-5xl font-bold mb-2">{collection.title}</h1>
              {collection.description && (
                <p className="text-lg md:text-xl max-w-2xl mx-auto px-4">
                  {collection.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Collection Title and Description (if no image) */}
      {!collection.image && (
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">{collection.title}</h1>
          {collection.description && (
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              {collection.description}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
