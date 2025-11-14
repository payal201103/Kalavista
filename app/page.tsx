import Link from 'next/link';
import Image from 'next/image';
import { Suspense } from 'react';
import { getFeaturedProducts, formatPrice, getProductImage } from '@/lib/shopify/products';
import { getCollections } from '@/lib/shopify/collections';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import HeroSection from '@/components/landing/HeroSection';
import AboutUs from '@/components/landing/AboutUs';
import FeaturedCollections from '@/components/collection/FeaturedCollections';
import WhoToWork from '@/components/landing/WhoToWork';
import WhyShopWithUs from '@/components/landing/WhyShopWithUs';
import CustomerReviews from '@/components/landing/CustomerReviews';
import FaqSection from '@/components/landing/FaqSection';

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


export default function HomePage() {
  return (
    <>
      <section>
        <HeroSection />
        <AboutUs />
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
      <section>
        <WhoToWork />
        <WhyShopWithUs />
        <CustomerReviews />
        <FaqSection />
      </section>
    </>
  );
}

