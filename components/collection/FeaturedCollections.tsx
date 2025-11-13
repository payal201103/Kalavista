"use client";

import { useRef } from "react";
import { getCollections } from "@/lib/shopify/collections";
import Link from "next/link";
import { Card } from "../ui/card";
import Image from "next/image";
import { Button } from "../ui/button";
import { ChevronsLeft, ChevronsRight } from "lucide-react";

interface Collection {
    id: string;
    handle: string;
    title: string;
    image?: {
        url: string;
        altText?: string | null;
    } | null;
}

export default async function FeaturedCollections() {
    const collections: Collection[] = await getCollections(6);
    if (!collections || collections.length === 0) return null;

    return <ClientCarousel collections={collections} />;
}

function ClientCarousel({ collections }: { collections: Collection[] }) {
    const scrollRef = useRef<HTMLDivElement | null>(null);

    const scroll = (direction: "left" | "right") => {
        const container = scrollRef.current;
        if (!container) return;

        const scrollAmount = container.offsetWidth / 1.2;
        container.scrollBy({
            left: direction === "left" ? -scrollAmount : scrollAmount,
            behavior: "smooth",
        });
    };

    return (
        <section className="py-16 ">
            <div className="lg:mx-20 px-4">
                <div className="text-center mb-10">
                    <h2 className="text-4xl md:text-9xl font-bold text-[#B50141]/10">
                        Collection List
                    </h2>
                </div>

                <div className="relative">
                    {/* Carousel */}
                    <div
                        ref={scrollRef}
                        className="flex overflow-x-auto space-x-6 scroll-smooth [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                    >
                        {collections.map((collection) => (
                            <Link
                                key={collection.id}
                                href={`/collections/${collection.handle}`}
                                className="flex-shrink-0 w-[80%] sm:w-[45%] md:w-[30%] lg:w-[23%]"
                            >
                                <Card className="overflow-hidden rounded-3xl border-0 shadow-2xl hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
                                    {collection.image && (
                                        <div className="relative aspect-[3/4]">
                                            <Image
                                                src={collection.image.url}
                                                alt={collection.image.altText || collection.title}
                                                fill
                                                className="object-cover"
                                            />
                                            <div className="absolute bottom-4 left-4">
                                                <div className="text-white px-4 py-1 rounded-md flex items-center gap-2 text-sm font-medium uppercase">
                                                    <span>Shop Now</span>
                                                    <span className="text-">→</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </Card>
                            </Link>
                        ))}
                    </div>

                    {/* Navigation Buttons */}
                    <div className="absolute top-1/2 -translate-y-1/2 flex items-center justify-between w-full px-2 pointer-events-none">
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => scroll("left")}
                            className="bg-[#D3D3D3]/70 hover:bg-white rounded-full h-10 w-10 transition-all pointer-events-auto"
                        >
                            <ChevronsLeft className="h-5 w-5 text-gray-700" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => scroll("right")}
                            className="bg-[#D3D3D3]/70 hover:bg-white rounded-full h-10 w-10 transition-all pointer-events-auto"
                        >
                            <ChevronsRight className="h-5 w-5 text-gray-700" />
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}