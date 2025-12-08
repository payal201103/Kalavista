import Image from "next/image";
import { getHeroSections } from "@/lib/shopify/hero";
import Link from "next/link";

export default async function HeroSection() {
  const heroData = await getHeroSections(1);
  const hero = heroData[0];
  const bannerImage = hero?.image || "/images/banr.jpg";

  return (
    <section className="relative w-full h-[75vh] sm:h-[80vh] md:h-[90vh]">
      <Image
        src={bannerImage}
        alt="Hero Banner"
        fill
        className="object-cover object-center"
        priority
      />

      <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-center px-6">
        <h1 className="text-white text-5xl font-bold">{hero?.title}</h1>
        <p className="text-white mt-3 text-xl">{hero?.subtitle}</p>
      </div>
      <Link href="/shop" className="absolute bottom-10 left-1/2 transform -translate-x-1/2">
        <button className="bg-[#D9D9D9] text-[#323232] px-6 py-3 rounded-full font-semibold hover:bg-gray-200 transition">
          Shop Now
        </button>
      </Link>
    </section>
  );
}
