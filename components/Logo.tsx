// components/Logo.tsx
import Image from "next/image";
import { getLogo } from "@/lib/shopify/logo";

export default async function Logo() {
    const logos = await getLogo();
    const logo = logos[0];

    return (
        <div className="relative h-12 w-32 sm:h-14 sm:w-36 md:h-16 md:w-40 lg:h-20 lg:w-48">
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
