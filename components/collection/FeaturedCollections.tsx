"use client";

import { getCollections } from "@/lib/shopify/collections";
import Link from "next/link";
import { Card, CardContent } from "../ui/card";
import Image from "next/image";
import { Button } from "../ui/button";
import { ArrowRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useEffect, useState, useRef } from "react";

interface Collection {
    id: string;
    handle: string;
    title: string;
    image?: {
        url: string;
        altText?: string;
    };
}

export default function FeaturedCollections() {
    const [collections, setCollections] = useState<Collection[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [itemsPerView, setItemsPerView] = useState(4);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const isDraggingRef = useRef(false);
    const startXRef = useRef(0);
    const scrollLeftRef = useRef(0);

    useEffect(() => {
        const fetchCollections = async () => {
            try {
                const data = await getCollections(6);
                setCollections(data);
            } catch (error) {
                console.error('Error loading collections:', error);
            }
        };
        fetchCollections();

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

    const maxIndex = Math.max(0, collections.length - itemsPerView);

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

    if (collections.length === 0) {
        return null;
    }

    // Calculate scrollbar thumb position and width
    const scrollbarThumbWidth = (itemsPerView / collections.length) * 100;
    const scrollbarThumbPosition = (currentIndex / collections.length) * 100;

    return (
        <section className="py-16">
            <div className="lg:mx-20 px-4">
                <div className="text-center mb-12">
                    <h2 className="text-6xl md:text-9xl font-bold bg-gradient-to-t via-[#B50141]/20 from-white to-[#B50141]/20 text-transparent bg-clip-text">
                        Collection List
                    </h2>
                </div>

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
                        className="flex transition-transform duration-500 ease-in-out"
                        style={{
                            transform: `translateX(-${currentIndex * (100 / itemsPerView)}%)`,
                            gap: itemsPerView === 1 ? '0' : '1.5rem'
                        }}
                    >
                        {collections.map((collection) => {
                            const image = collection.image;

                            return (
                                <div
                                    key={collection.id}
                                    className="flex-shrink-0"
                                    style={{
                                        width: itemsPerView === 1
                                            ? '100%'
                                            : `calc(${100 / itemsPerView}% - ${(itemsPerView - 1) * 24 / itemsPerView}px)`
                                    }}
                                >
                                    <Link href={`/collections/${collection.handle}`}>
                                        <Card className="overflow-hidden rounded-3xl border-0 transition-all duration-300">
                                            {image && (
                                                <div className="relative aspect-[3/4]">
                                                    <Image
                                                        src={image.url}
                                                        alt={image.altText || collection.title}
                                                        fill
                                                        className="object-cover"
                                                        draggable={false}
                                                    />
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                                                    <div className="absolute bottom-4 left-4">
                                                        <div className="text-white px-4 py-1 rounded-md flex items-center gap-2 text-sm font-bold uppercase">
                                                            <span>Shop Now</span>
                                                            <span className="text-xs">
                                                                <ArrowRight className="w-4 h-4" />
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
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
                                className="bg-[#D3D3D3] hover:bg-white rounded-full h-8 w-8 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                onClick={handlePrevious}
                                disabled={currentIndex === 0}
                            >
                                <ChevronsLeft className="h-5 w-5 text-gray-700" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="bg-[#D3D3D3] hover:bg-white rounded-full h-8 w-8 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                onClick={handleNext}
                                disabled={currentIndex >= maxIndex}
                            >
                                <ChevronsRight className="h-5 w-5 text-gray-700" />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}