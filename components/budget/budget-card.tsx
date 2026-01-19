import Image from "next/image";
import Link from "next/link";
import { getBudgetCards } from "@/lib/shopify/budget-card";
import { Button } from "../ui/button";
import { ShoppingCart } from "lucide-react";

export default async function BudgetCardSection() {
    try {
        const cards = await getBudgetCards(10);

        if (!cards || cards.length === 0) {
            return null;
        }

        return (
            <section className="lg:mx-20 mx-4 lg:py-10">
                <div className="text-center mb-6 lg:text-start">
                    <h2 className="text-4xl font-normal text-[#B50141] font-bangers mb-2">
                        Shop by Categories
                    </h2>
                    <p className="text-muted-foreground font-comicNeue text-base max-w-xl">
                        Discover creativity across every category - choose what fits you best.
                    </p>
                </div>

                {/* GRID LAYOUT */}
                <div className="container mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {cards.map((card: any, index: number) => {
                        const currentPrice = parseInt(card.price);
                        const previousPrice = index > 0 ? parseInt(cards[index - 1].price) : 0;
                        const minPrice = previousPrice + 1;
                        const maxPrice = currentPrice;

                        return (
                            <Link
                                key={card.id}
                                href={`/products?minPrice=${minPrice}&maxPrice=${maxPrice}`}
                                className="relative rounded-2xl shadow-md flex flex-col items-center p-3 bg-white text-center border-r-black border-b-black border-b-4 border-r-4 hover:shadow-xl transition-shadow"
                            >
                                {card.image && (
                                    <Image
                                        src={card.image.url}
                                        alt={card.image.altText || "Budget Image"}
                                        width={card.image.width || 200}
                                        height={card.image.height || 200}
                                        className="w-full h-96 lg:h-[500px] object-cover opacity-80 rounded-lg"
                                    />
                                )}
                                <div className="absolute text-4xl items-center flex flex-col justify-end py-5 lg:py-20 h-96 lg:h-[550px]">
                                    {/* <div className="pt-28">
                                        <h3 className="font-bangers text-[#B50141] mt-3">{card.title}</h3>
                                        <p className="font-comicNeuen text-[#B50141] mt-1">
                                            ₹{card.price}
                                        </p>
                                    </div> */}
                                    <Button className="w-full rounded-full bg-[#323232] text-white hover:bg-[#323232]/90 font-comicNeue">
                                        <ShoppingCart className="mr-2 h-4 w-4" />
                                        shop now
                                    </Button>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>
        );
    } catch (error) {
        console.error("Error loading budget cards:", error);
        return null;
    }
}