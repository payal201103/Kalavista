import Link from "next/link";
import { Card, CardContent } from "../ui/card";
import Image from "next/image";
import { formatPrice, getFeaturedProducts, getProductImage } from "@/lib/shopify/products";

export default async function BestSellerCard() {

    const { products } = await getFeaturedProducts(4);

    if (products.length === 0) return null;
    return (
        <>
            <section>
                <div className="text-center">
                    <h2 className="text-6xl md:text-9xl font-bold bg-gradient-to-t via-[#B50141]/20 from-white to-[#B50141]/20 text-transparent bg-clip-text">
                        POPULARS
                    </h2>

                </div>

                <div className=" text-center">
                    <h1 className="font-bangers font-normal text-[#B50141] text-3xl">CHECK THE BESTSELLERS</h1>
                </div>

                <div className="mx-4 sm:mx-10 lg:mx-20 px-4 py-10">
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
                                    className="overflow-hidden rounded-3xl border hover:shadow-xl transition-all"
                                >
                                    <Link href={`/products/${product.handle}`}>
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
                                    </Link>

                                </Card>
                            );
                        })}
                    </div>
                </div>
            </section>
        </>
    )
}