import Link from 'next/link';
import Image from 'next/image';
import { Suspense } from 'react';
import { getFeaturedProducts, formatPrice, getProductImage } from '@/lib/shopify/products';
import { getCollections } from '@/lib/shopify/collections';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

async function FeaturedProducts() {
  try {
    const { products } = await getFeaturedProducts(8);
    
    if (products.length === 0) {
      return null;
    }

    return (
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Featured Products</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Discover our handpicked selection of premium products.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => {
              const image = getProductImage(product);
              const price = formatPrice(
                product.priceRange.minVariantPrice.amount,
                product.priceRange.minVariantPrice.currencyCode
              );
              
              return (
                <Link key={product.id} href={`/products/${product.handle}`}>
                  <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative aspect-square">
                      {image && (
                        <Image
                          src={image.url}
                          alt={image.altText || product.title}
                          fill
                          className="object-cover"
                        />
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold mb-2 line-clamp-2">{product.title}</h3>
                      <p className="text-lg font-bold">{price}</p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
          <div className="text-center mt-12">
            <Button asChild size="lg">
              <Link href="/products">View All Products</Link>
            </Button>
          </div>
        </div>
      </section>
    );
  } catch (error) {
    console.error('Error loading featured products:', error);
    return null;
  }
}

async function FeaturedCollections() {
  try {
    const collections = await getCollections(6);
    
    if (collections.length === 0) {
      return null;
    }

    return (
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Shop by Collection</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Browse our curated collections.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((collection) => {
              const image = collection.image;
              
              return (
                <Link key={collection.id} href={`/collections/${collection.handle}`}>
                  <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                    {image && (
                      <div className="relative aspect-video">
                        <Image
                          src={image.url}
                          alt={image.altText || collection.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    <CardContent className="p-6">
                      <h3 className="text-xl font-semibold">{collection.title}</h3>
                      {collection.description && (
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                          {collection.description}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
          <div className="text-center mt-12">
            <Button asChild variant="outline" size="lg">
              <Link href="/collections">View All Collections</Link>
            </Button>
          </div>
        </div>
      </section>
    );
  } catch (error) {
    console.error('Error loading collections:', error);
    return null;
  }
}

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-r from-primary/10 to-primary/5">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Welcome to Our Store</h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Discover amazing products with exceptional quality and service.
          </p>
          <div className="flex gap-4 justify-center">
            <Button asChild size="lg">
              <Link href="/products">Shop Now</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/collections">Browse Collections</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <Suspense fallback={
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Featured Products</h2>
              <p className="text-muted-foreground">Loading products...</p>
            </div>
          </div>
        </section>
      }>
        <FeaturedProducts />
      </Suspense>

      {/* Collections */}
      <Suspense fallback={null}>
        <FeaturedCollections />
      </Suspense>
    </>
  );
}

