"use client";

import Link from "next/link";
import { Card } from "../ui/card";
import Image from "next/image";
import { Button } from "../ui/button";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { useEffect, useState, useRef } from "react";
import { formatPrice, getFeaturedProducts, getProductImage } from "@/lib/shopify/products";

interface Product {
    id: string;
    handle: string;
    title: string;
    priceRange: {
        minVariantPrice: {
            amount: string;
            currencyCode: string;
        };
    };
    variants: {
        edges: Array<{
            node: any;
        }>;
    };
    images?: {
        edges: Array<{
            node: {
                url: string;
                altText?: string;
            };
        }>;
    };
}

export default function BestSellerCard() {
    const [products, setProducts] = useState<Product[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [itemsPerView, setItemsPerView] = useState(4);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const isDraggingRef = useRef(false);
    const startXRef = useRef(0);
    const scrollLeftRef = useRef(0);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const { products: fetchedProducts } = await getFeaturedProducts(6);
                setProducts(fetchedProducts);
            } catch (error) {
                console.error('Error loading products:', error);
            }
        };
        fetchProducts();

        const handleResize = () => {
            if (window.innerWidth < 640) {
                setItemsPerView(1);
            } else if (window.innerWidth < 1024) {
                setItemsPerView(2);
            } else {
                setItemsPerView(4);
            }
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const maxIndex = Math.max(0, products.length - itemsPerView);

    const handlePrevious = () => {
        setCurrentIndex((prev) => Math.max(0, prev - 1));
    };

    const handleNext = () => {
        setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
    };

    // Mouse/Touch drag handlers
    const handleMouseDown = (e: React.MouseEvent) => {
        isDraggingRef.current = true;
        startXRef.current = e.pageX;
        scrollLeftRef.current = currentIndex;
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        isDraggingRef.current = true;
        startXRef.current = e.touches[0].pageX;
        scrollLeftRef.current = currentIndex;
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDraggingRef.current) return;
        e.preventDefault();

        const x = e.pageX;
        const walk = startXRef.current - x;
        const containerWidth = scrollContainerRef.current?.offsetWidth || 0;
        const threshold = containerWidth / itemsPerView / 3;

        if (Math.abs(walk) > threshold) {
            if (walk > 0 && currentIndex < maxIndex) {
                setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
                startXRef.current = x;
            } else if (walk < 0 && currentIndex > 0) {
                setCurrentIndex((prev) => Math.max(0, prev - 1));
                startXRef.current = x;
            }
        }
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (!isDraggingRef.current) return;

        const x = e.touches[0].pageX;
        const walk = startXRef.current - x;
        const containerWidth = scrollContainerRef.current?.offsetWidth || 0;
        const threshold = containerWidth / itemsPerView / 3;

        if (Math.abs(walk) > threshold) {
            if (walk > 0 && currentIndex < maxIndex) {
                setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
                startXRef.current = x;
            } else if (walk < 0 && currentIndex > 0) {
                setCurrentIndex((prev) => Math.max(0, prev - 1));
                startXRef.current = x;
            }
        }
    };

    const handleMouseUp = () => {
        isDraggingRef.current = false;
    };

    const handleTouchEnd = () => {
        isDraggingRef.current = false;
    };

    // Wheel scroll handler
    const handleWheel = (e: React.WheelEvent) => {
        e.preventDefault();

        if (e.deltaX > 30 && currentIndex < maxIndex) {
            setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
        } else if (e.deltaX < -30 && currentIndex > 0) {
            setCurrentIndex((prev) => Math.max(0, prev - 1));
        }
    };

    if (products.length === 0) {
        return null;
    }

    const scrollbarThumbWidth = (itemsPerView / products.length) * 100;
    const scrollbarThumbPosition = (currentIndex / products.length) * 100;

    return (
        <section className="py-16">
            <div className="text-center mb-4">
                <h2 className="text-6xl md:text-9xl font-bold bg-gradient-to-t via-[#B50141]/20 from-white to-[#B50141]/20 text-transparent bg-clip-text">
                    POPULARS
                </h2>
            </div>

            <div className="text-center mb-12">
                <h1 className="font-bangers font-normal text-[#B50141] text-3xl">CHECK THE BESTSELLERS</h1>
            </div>

            <div className="lg:mx-20 px-4">
                <div
                    className="relative overflow-hidden cursor-grab active:cursor-grabbing"
                    ref={scrollContainerRef}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    onWheel={handleWheel}
                >
                    <div
                        className="flex gap-6 transition-transform duration-500 ease-in-out"
                        style={{
                            transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
                        }}
                    >
                        {products.map((product) => {
                            const image = getProductImage(product);
                            const price = formatPrice(
                                product.priceRange.minVariantPrice.amount,
                                product.priceRange.minVariantPrice.currencyCode
                            );

                            return (
                                <div
                                    key={product.id}
                                    className="flex-shrink-0"
                                    style={{ width: `calc(${100 / itemsPerView}% - ${(itemsPerView - 1) * 24 / itemsPerView}px)` }}
                                >
                                    <Link href={`/products/${product.handle}`}>
                                        <Card className="overflow-hidden rounded-3xl border-0 transition-all duration-300">
                                            <div className="relative aspect-square">
                                                {image && (
                                                    <Image
                                                        src={image.url}
                                                        alt={image.altText || product.title}
                                                        fill
                                                        className="object-cover"
                                                        draggable={false}
                                                    />
                                                )}
                                            </div>
                                        </Card>
                                    </Link>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-8 flex items-center justify-between gap-6">
                        <div className="flex-1 h-1 bg-gray-300 rounded-full relative overflow-hidden">
                            <div
                                className="absolute h-full bg-gray-600 rounded-full transition-all duration-500 ease-in-out"
                                style={{
                                    width: `${scrollbarThumbWidth}%`,
                                    left: `${scrollbarThumbPosition}%`
                                }}
                            />
                        </div>

                        <div className="flex space-x-4">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="bg-[#D3D3D3] hover:bg-white rounded-full md:h-8 md:w-8 lg:h-10 lg:w-10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                onClick={handlePrevious}
                                disabled={currentIndex === 0}
                            >
                                <ChevronsLeft className="md:h-5 md:w-5 lg:h-6 lg:w-6 text-gray-700" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="bg-[#D3D3D3] hover:bg-white rounded-full md:h-8 md:w-8 lg:h-10 lg:w-10 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                onClick={handleNext}
                                disabled={currentIndex >= maxIndex}
                            >
                                <ChevronsRight className="md:h-5 md:w-5 lg:h-6 lg:w-6 text-gray-700" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}