//arrivals page showing newly added products
import { getNewArrivals } from '@/lib/shopify/products';
import { ShopifyProduct } from '@/types/shopify';
import ProductCard from '@/components/product/product-card';
import ColorKitPopup from '@/components/ColorKitImage';

export const revalidate = 60;

export default async function Arrival() {
    const { products } = await getNewArrivals(20);

    return (
        <>
            <ColorKitPopup />
            <div className="py-12 md:py-16">
                <div className="px-4 sm:px-6 md:px-12 lg:px-20">
                    {/* Heading Section */}
                    <div className="text-center space-y-6 mb-8 sm:mb-10">
                        <h2 className="text-[#B50141] font-barlow text-4xl lg:text-5xl font-semibold">
                            New Arrivals
                        </h2>
                        <div className="w-16 h-px mx-auto" />
                    </div>

                    {/* Product Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 font-jost">
                        {products.map((product: ShopifyProduct) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
}
