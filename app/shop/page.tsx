import { Suspense } from 'react';
import Banner from '@/components/Banner';
import ProductsContent from '../products/ProductsContent';
import ColorKitPopup from '@/components/ColorKitImage';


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
    </>
  );
}
