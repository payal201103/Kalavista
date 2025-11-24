import Link from "next/link";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import Image from "next/image";
import { formatPrice, getFeaturedProducts, getProductImage } from "@/lib/shopify/products";
import AddToCartButton from "../AddToCartButton";

export default async function FeaturedProducts() {
    try {
        const { products } = await getFeaturedProducts(4);

        if (products.length === 0) return null;

        return (
            <section className="py-16">
                <div className="mx-4 sm:mx-10 lg:mx-20 px-4">
                    <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-6 mb-10">

                        <div className="text-start">
                            <h2 className="text-4xl sm:text-4xl font-normal text-[#323232] font-bangers mb-2">
                                Newest Selections
                            </h2>
                            <p className="text-muted-foreground font-comicNeue text-base max-w-xl">
                                Lorem Ipsum is simply dummy text of the printing and typesetting industry.
                            </p>
                        </div>

                        <div className="md:text-right">
                            <Button asChild size="lg" className="w-full sm:w-auto">
                                <Link href="/products">View All Products</Link>
                            </Button>
                        </div>
                    </div>

                    {/* Product Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {products.map((product) => {
                            const image = getProductImage(product);
                            const price = formatPrice(
                                product.priceRange.minVariantPrice.amount,
                                product.priceRange.minVariantPrice.currencyCode
                            );
                            const variant = product.variants.edges[0].node;

                            return (
                                <Card
                                    key={product.id}
                                    className="overflow-hidden rounded-3xl border hover:border-r-4 hover:border-r-black hover:border-b-4 hover:border-b-black hover:shadow-xl transition-all flex flex-col"
                                >
                                    <Link href={`/products/${product.handle}`} className="flex-grow flex flex-col">
                                        <div className="relative aspect-square">
                                            {image && (
                                                <Image
                                                    src={image.url}
                                                    alt={image.altText || product.title}
                                                    fill
                                                    className="object-cover !rounded-3xl p-3"
                                                />
                                            )}
                                        </div>

                                        <CardContent className="p-4 flex-grow flex flex-col">
                                            <h3 className="font-normal mb-1 font-bangers text-xl text-[#323232]">
                                                {product.title}
                                            </h3>
                                            <p className="font-comicNeue text-sm mb-1">6-inch-scale Marvel</p>
                                            <p className="text-lg font-bold mt-auto">{price}</p>
                                        </CardContent>
                                    </Link>

                                    <div className="p-4 pt-0 mt-auto">
                                        <AddToCartButton
                                            variantId={variant.id}
                                            variant={variant}
                                            productTitle={product.title}
                                            quantity={1}
                                            className="w-full rounded-full bg-[#323232] text-white"
                                        />
                                    </div>
                                </Card>
                            );
                        })}
                    </div>

                </div>
            </section>
        );
    } catch (error) {
        console.error("Error loading featured products:", error);
        return null;
    }
}