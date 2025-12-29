import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { Metadata } from 'next';
import { getProduct, getProductRecommendations, getAllProductHandles } from '@/lib/shopify/products';
import ProductDetails from '@/components/product/product-details';
import ProductRecommendations from '@/components/product/product-recommendations';
import Banner from '@/components/Banner';
import WhyShopWithUs from '@/components/landing/WhyShopWithUs';
import CustomerReviews from '@/components/landing/CustomerReviews';
import FaqSection from '@/components/landing/FaqSection';

// Enable Incremental Static Regeneration - revalidate every 60 seconds
export const revalidate = 60;

// Use dynamic rendering to avoid build-time API calls
export const dynamic = 'force-dynamic';

// Allow dynamic params for products not generated at build time
export const dynamicParams = true;

interface ProductPageProps {
  params: Promise<{
    handle: string;
  }>;
}

export async function generateStaticParams() {
  // Return empty array during build to avoid API calls
  // Products will be generated on-demand with ISR
  if (process.env.SKIP_BUILD_STATIC_GENERATION === 'true') {
    return [];
  }
  
  try {
    const handles = await getAllProductHandles();
    return handles.map((handle: string) => ({
      handle: handle,
    }));
  } catch (error) {
    console.error('Error generating static params:', error);
    // Return empty array on error - pages will be generated on-demand
    return [];
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  try {
    const { handle } = await params;
    const product = await getProduct(handle);

    if (!product) {
      return {
        title: 'Product Not Found',
      };
    }

    const primaryImage = product.images.edges[0]?.node;

    return {
      title: `${product.title} | My Store`,
      description: product.description || `Shop ${product.title}`,
      openGraph: {
        title: product.title,
        description: product.description || '',
        images: primaryImage ? [
          {
            url: primaryImage.url,
            width: primaryImage.width,
            height: primaryImage.height,
            alt: primaryImage.altText || product.title,
          }
        ] : [],
      },
    };
  } catch (error) {
    return {
      title: 'Product Not Found',
    };
  }
}

async function ProductDetailsWrapper({ handle }: { handle: string }) {
  try {
    const product = await getProduct(handle);

    if (!product) {
      notFound();
    }

    return <ProductDetails product={product} />;
  } catch (error) {
    console.error('Error loading product:', error);
    notFound();
  }
}

async function ProductRecommendationsWrapper({ productId }: { productId: string }) {
  try {
    const recommendations = await getProductRecommendations(productId);

    if (recommendations.length === 0) {
      return null;
    }

    return <ProductRecommendations products={recommendations} />;
  } catch (error) {
    console.error('Error loading recommendations:', error);
    return null;
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  let productId: string | null = null;
  const { handle } = await params;

  try {
    const product = await getProduct(handle);
    productId = product?.id || null;
  } catch (error) {
  }

  return (
    <>
      <div className="w-full">
        <Suspense fallback={
          <div className="w-full h-[200px] sm:h-[300px] lg:h-[700px] bg-gray-200 animate-pulse rounded-b-2xl" />
        }>
          <Banner />
        </Suspense>
      </div>
      <div className="lg:mx-20 px-4 py-8">
        <Suspense fallback={<div className="animate-pulse rounded-md bg-muted w-full h-[500px]" />}>
          <ProductDetailsWrapper handle={handle} />
        </Suspense>

        {productId && (
          <div className="mt-16">
            <Suspense fallback={null}>
              <ProductRecommendationsWrapper productId={productId} />
            </Suspense>
          </div>
        )}
      </div>

      <div>
        <WhyShopWithUs />
        <CustomerReviews />
        <FaqSection />
      </div>
    </>
  );
}