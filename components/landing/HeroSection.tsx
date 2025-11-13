import Image from "next/image";

export default function HeroSection() {
    return (
        <section className="relative bg-gray-50 dark:bg-gray-900 w-full h-[70vh] sm:h-[80vh] md:h-[86vh]">
            <Image
                src="/images/banner.jpg"
                alt="Banner image"
                fill
                className="object-cover object-center"
                priority
            />

            {/* Optional overlay or content */}
            <div className="absolute inset-0 bg-black/30 flex flex-col items-center justify-center text-center px-4" />
        </section>
    );
}
