import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import Image from 'next/image';
import { Metadata } from 'next';
import { getProduct, getProductRecommendations, getAllProductHandles } from '@/lib/shopify/products';
import ProductDetails from '@/components/product/product-details';
import ProductRecommendations from '@/components/product/product-recommendations';

interface ProductPageProps {
  params: Promise<{
    handle: string;
  }>;
}

export async function generateStaticParams() {
  try {
    // Get all product handles from Shopify for static generation
    const handles = await getAllProductHandles();

    return handles.map((handle: string) => ({
      handle: handle,
    }));
  } catch (error) {
    console.error('Error generating static params:', error);
    // Return empty array as fallback - pages will be generated on-demand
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
  // First, try to get the product to extract the ID for recommendations
  let productId: string | null = null;
  const { handle } = await params;

  try {
    const product = await getProduct(handle);
    productId = product?.id || null;
  } catch (error) {
    // Will be handled in the ProductDetailsWrapper
  }

  return (
    <>
      {/* Banner */}
      <div className="w-full">
        <div className="relative w-full h-[200px] sm:h-[300px] lg:h-[700px]">
          <Image
            src="/images/product/banner.jpg"
            alt="Banner"
            fill
            className="object-cover bg-white rounded-b-2xl"
            priority
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bangers text-[#323232] drop-shadow-lg">
              MARVEL
            </h1>
            <p className="text-gray-700 text-base sm:text-lg lg:text-xl font-medium">
              Your one-stop shop for all your needs.
            </p>
          </div>
        </div>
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
    </>
  );
}