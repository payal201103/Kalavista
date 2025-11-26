// components/Logo.tsx
"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { getLogo } from "@/lib/shopify/logo";

interface LogoData {
    image: {
        url: string;
        altText?: string;
    };
}

export default function Logo() {
    const [logo, setLogo] = useState<LogoData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchLogo() {
            try {
                const logos = await getLogo();
                if (logos && logos[0]) {
                    setLogo(logos[0]);
                }
            } catch (error) {
                console.error("Error fetching logo:", error);
            } finally {
                setLoading(false);
            }
        }
        fetchLogo();
    }, []);

    if (loading) {
        return (
            <div className="relative h-12 w-32 md:h-16 md:w-40 lg:h-20 lg:w-48 bg-gray-800 animate-pulse rounded" />
        );
    }

    return (
        <div className="relative h-12 w-32 md:h-16 md:w-40 lg:h-20 lg:w-48">
            {logo?.image && (
                <Image
                    src={logo.image.url}
                    alt={logo.image.altText || "Logo"}
                    fill
                    className="object-contain"
                    sizes="(max-width: 640px) 128px,
                 (max-width: 768px) 144px,
                 (max-width: 1024px) 160px,
                 192px"
                    priority
                />
            )}
        </div>
    );
}