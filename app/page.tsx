import Link from 'next/link';
import Image from 'next/image';
import { Suspense } from 'react';
import { getFeaturedProducts, formatPrice, getProductImage } from '@/lib/shopify/products';
import { getCollections } from '@/lib/shopify/collections';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

// Enable Incremental Static Regeneration - revalidate every 60 seconds
export const revalidate = 60;
import HeroSection from '@/components/landing/HeroSection';
import AboutUs from '@/components/landing/AboutUs';
import FeaturedCollections from '@/components/collection/FeaturedCollections';
import WhoToWork from '@/components/landing/WhoToWork';
import WhyShopWithUs from '@/components/landing/WhyShopWithUs';
import CustomerReviews from '@/components/landing/CustomerReviews';
import FaqSection from '@/components/landing/FaqSection';
import FeaturedProducts from '@/components/landing/FeaturedProducts';
import ColorKit from '@/components/landing/ColorKit';
import BestSellerCard from '@/components/bestSellers/bestseller-card';
import PopUpCard from '@/components/landing/Popup-card';
import InfiniteScroller from '@/components/landing/InfiniteScroller';
import BudgetCardSection from '@/components/budget/budget-card';


export default function HomePage() {
  return (
    <>
      <section>
        <HeroSection />
        <AboutUs />
      </section>

      {/* Collections */}
      <Suspense fallback={null}>
        <FeaturedCollections />
      </Suspense>
      <section>
        <ColorKit />
        <InfiniteScroller />
        <BudgetCardSection />
        <WhoToWork />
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

      {/* Pop-up Card */}
      <section>
        <PopUpCard />
      </section>

      <section>
        <BestSellerCard />
        <WhyShopWithUs />
        <CustomerReviews />
        <FaqSection />
      </section>
    </>
  );
}

