import Image from 'next/image';
import { getBanner } from '@/lib/shopify/banner';

export default async function Banner() {
  const banner = await getBanner();

  if (!banner || !banner.image) {
    return null;
  }

  return (
    <div className="w-full h-[200px] sm:h-[300px] lg:h-[700px] relative rounded-b-2xl overflow-hidden">
      <Image
        src={banner.image.url}
        alt={banner.image.altText || banner.title || 'Banner'}
        fill
        sizes="100vw"
        priority
        className="object-cover"
      />
      <div className="absolute inset-0 bg-white/30 flex items-center justify-center">
        <div className="text-[#323232] text-center">
          <h1 className="text-8xl font-bangers font-bold">{banner.title}</h1>
          <p className="text-lg font-inter mt-2">{banner.description}</p>
        </div>
      </div>
    </div>
  );
}

