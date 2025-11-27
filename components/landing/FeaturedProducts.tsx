import Link from "next/link";
import { Button } from "../ui/button";
import { getFeaturedProducts } from "@/lib/shopify/products";
import ProductCard from "@/components/product/product-card";

export default async function FeaturedProducts() {
    try {
        const { products } = await getFeaturedProducts(4);

        if (products.length === 0) return null;

        return (
            <section className="py-16">
                <div className="mx-4 sm:mx-10 lg:mx-20 px-4">
                    {/* Header Section */}
                    <div
                        className="
                            flex flex-col 
                            md:flex-row md:justify-between md:items-center 
                            gap-6 mb-10
                        "
                    >
                        {/* Title + Subtitle */}
                        <div className="text-center md:text-start">
                            <h2 className="text-4xl sm:text-4xl font-normal text-[#323232] font-bangers mb-2">
                                Newest Selections
                            </h2>
                            <p className="text-muted-foreground font-comicNeue text-base max-w-xl mx-auto md:mx-0">
                                Say hello to the latest additions made for little hands and big imaginations.
                            </p>
                        </div>

                        {/* CTA Button */}
                        <div className="flex justify-center md:justify-end">
                            <Button 
                                asChild 
                                size="lg" 
                                className="w-full sm:w-auto md:w-auto"
                            >
                                <Link href="/shop">View All Products</Link>
                            </Button>
                        </div>
                    </div>

                    {/* Product Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {products.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                </div>
            </section>
        );
    } catch (error) {
        console.error("Error loading featured products:", error);
        return null;
    }
}
