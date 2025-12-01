'use client';

import { useState, useCallback, useMemo } from 'react';
import Image from 'next/image';
import { Plus } from 'lucide-react';
import { InteractivePoster, PosterHotspot } from '@/lib/shopify/interactivePoster';
import QuickViewModal from '@/components/product/QuickViewModal';

interface InteractivePopupCardProps {
  poster: InteractivePoster;
  hotspots: PosterHotspot[];
}

export default function InteractivePopupCard({ poster, hotspots }: InteractivePopupCardProps) {
  const [hoveredHotspot, setHoveredHotspot] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<{ id: string; handle: string } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filter hotspots for this poster
  const posterHotspots = useMemo(() => {
    return hotspots.filter((hotspot) => hotspot.posterId === poster.id);
  }, [hotspots, poster.id]);

  const handleHotspotClick = useCallback((hotspot: PosterHotspot) => {
    if (hotspot.product) {
      setSelectedProduct({
        id: hotspot.product.id,
        handle: hotspot.product.handle,
      });
      setIsModalOpen(true);
    }
  }, []);

  const handleHotspotHover = useCallback((hotspotId: string | null) => {
    // Only show hover on desktop (screen width > 1024px)
    if (typeof window !== 'undefined' && window.innerWidth > 1024) {
      setHoveredHotspot(hotspotId);
    }
  }, []);

  if (!poster.posterImage) {
    return null;
  }

  return (
    <>
      <section className="hidden md:block w-full flex justify-center my-10">
        <div className="w-full relative">
          <div className="relative overflow-hidden bg-no-repeat bg-center bg-cover h-[420px] md:h-[600px] xl:h-[942px] lg:h-[800px] rounded-t-[20px] md:rounded-t-[32px] xl:rounded-t-[50px]">
            {/* Poster Image */}
            <Image
              src={poster.posterImage.url}
              alt={poster.posterImage.altText || poster.title || 'Interactive Poster'}
              fill
              sizes="100vw"
              className="object-cover pointer-events-none select-none"
              priority
            />

            {/* Interactive Hotspots */}
            {posterHotspots.map((hotspot) => {
              if (!hotspot.product || typeof hotspot.positionTop !== 'number' || typeof hotspot.positionLeft !== 'number') {
                return null;
              }

              const isHovered = hoveredHotspot === hotspot.id;
              const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;

              return (
                <button
                  key={hotspot.id}
                  onClick={() => handleHotspotClick(hotspot)}
                  onMouseEnter={() => handleHotspotHover(hotspot.id)}
                  onMouseLeave={() => handleHotspotHover(null)}
                  className="absolute z-10 transition-all duration-200 group"
                  style={{
                    top: `${hotspot.positionTop}%`,
                    left: `${hotspot.positionLeft}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  aria-label={`View ${hotspot.product.title}`}
                >
                  {/* Plus Button */}
                  <div
                    className={`
                      bg-[#323232] text-white rounded-full p-2 md:p-3 shadow-lg
                      transition-all duration-200
                      ${isHovered || isMobile ? 'scale-125' : 'scale-100'}
                      ${isHovered || isMobile ? 'bg-[#B50141]' : 'bg-[#323232]'}
                      hover:scale-125 hover:bg-[#B50141]
                      active:scale-110
                    `}
                  >
                    <Plus className="h-4 w-4 md:h-5 md:w-5" strokeWidth={3} />
                  </div>

                  {/* Tooltip (Desktop only, on hover) */}
                  {isHovered && !isMobile && hotspot.product && (
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-white rounded-lg shadow-xl p-3 min-w-[200px] z-20 animate-fadeIn pointer-events-none">
                      <p className="text-sm font-semibold text-gray-900 mb-1 line-clamp-2">
                        {hotspot.tooltipText || hotspot.product.title}
                      </p>
                      {hotspot.product.price && (
                        <p className="text-sm font-bold text-[#323232]">
                          {new Intl.NumberFormat('en-US', {
                            style: 'currency',
                            currency: hotspot.product.price.currencyCode,
                          }).format(parseFloat(hotspot.product.price.amount))}
                        </p>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quick View Modal */}
      {selectedProduct && (
        <QuickViewModal
          productId={selectedProduct.id}
          productHandle={selectedProduct.handle}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedProduct(null);
          }}
        />
      )}
    </>
  );
}

