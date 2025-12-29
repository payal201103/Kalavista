//arrivals page showing newly added products
import { getNewArrivals } from '@/lib/shopify/products';
import { ShopifyProduct } from '@/types/shopify';
import ProductCard from '@/components/product/product-card';
import ColorKitPopup from '@/components/ColorKitImage';

export const revalidate = 60;

// Use dynamic rendering to avoid build-time API calls
export const dynamic = 'force-dynamic';

export default async function Arrival() {
    let products: ShopifyProduct[] = [];
    
    try {
        const result = await getNewArrivals(20);
        products = result.products;
    } catch (error) {
        console.error('Error fetching new arrivals:', error);
        // Return empty products array on error
    }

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
                    {products.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 font-jost">
                            {products.map((product: ShopifyProduct) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-gray-500">No products available at the moment. Please check back later.</p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
