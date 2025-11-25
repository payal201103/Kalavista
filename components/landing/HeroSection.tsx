import Image from "next/image";
import { getHeroSections } from "@/lib/shopify/hero";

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
    </section>
  );
}
