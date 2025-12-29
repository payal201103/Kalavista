import { Suspense } from 'react';
import Banner from '@/components/Banner';
import ProductsContent from '../products/ProductsContent';
import ColorKitPopup from '@/components/ColorKitImage'; 
import WhoToWork from '@/components/landing/WhoToWork';
import BestSellerCard from '@/components/bestSellers/bestseller-card';
import WhyShopWithUs from '@/components/landing/WhyShopWithUs';
import CustomerReviews from '@/components/landing/CustomerReviews';
import FaqSection from '@/components/landing/FaqSection';

// Enable Incremental Static Regeneration - revalidate every 60 seconds
export const revalidate = 60;

// Use dynamic rendering to avoid build-time API calls
export const dynamic = 'force-dynamic';

export default function ProductsPage() {
  return (
    <>
      <ColorKitPopup />
      {/* Banner */}
      <div className="w-full">
        <Suspense fallback={
          <div className="w-full h-[200px] sm:h-[300px] lg:h-[700px] bg-gray-200 animate-pulse rounded-b-2xl" />
        }>
          <Banner />
        </Suspense>
      </div>
      <ProductsContent />
      <WhoToWork />
      <BestSellerCard />
      <WhyShopWithUs />
      <CustomerReviews />
      <FaqSection />
    </>
  );
}
