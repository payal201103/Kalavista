"use client";
import { useEffect, useState } from "react";
import { getCommunityImages } from "@/lib/shopify/community";

export default function CommunityImages() {
    const [images, setImages] = useState<any[]>([]);

    useEffect(() => {
        async function load() {
            const result = await getCommunityImages();
            setImages(result);
        }
        load();
    }, []);

    return (
        <div className="w-full flex flex-col items-center justify-center gap-4">
            {images.map((img: any, i: number) => (
                <img
                    key={i}
                    src={img?.image?.url}
                    alt="Community"
                    className="w-[220px] h-auto object-contain mx-auto"
                />
            ))}
        </div>
    );
}
