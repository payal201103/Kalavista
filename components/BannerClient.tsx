"use client";

import Image from "next/image";

export default function BannerImageClient({ banners }) {
  const banner = banners[0];

  return (
    <section className="relative w-full h-[800px] overflow-hidden">
      {banner?.image && (
        <Image
          src={banner.image.url}
          alt={banner.image.altText || banner.title}
          width={banner.image.width}
          height={banner.image.height}
          className="object-cover w-full h-full"
        />
      )}

      <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
        <div className="text-white text-center">
          <h1 className="text-4xl font-bold">{banner.title}</h1>
          <p className="text-lg mt-2">{banner.description}</p>
        </div>
      </div>
    </section>
  );
}
