import Image from "next/image";
import React from "react";

export default function PopupCard() {
  return (
    <section className="w-full flex justify-center my-10">
      {/* Wrapper controls overall section sizing and responsive behavior */}
      <div className="w-full">
        <div className="relative overflow-hidden bg-no-repeat bg-center bg-cover h-[420px] md:h-[600px] xl:h-[942px] lg:h-[800px] rounded-t-[20px] md:rounded-t-[32px] xl:rounded-t-[50px]">
          <Image
            src="/images/pop-up-card/pop-up-card.png"
            alt="popup background"
            fill
            sizes="(min-width: 1280px) 1440px, 100vw"
            className="object-cover pointer-events-none select-none"
          />

          {/* Overlay content placeholder (centered content) */}
          <div className="relative z-10 flex items-center justify-center h-full">
            <div className="mt-8 md:mt-12 lg:mt-20">
              {/* Add interactive elements here if needed */}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
