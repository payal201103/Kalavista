import { Suspense } from "react";
import { getInteractivePoster, getPosterHotspots } from "@/lib/shopify/interactivePoster";
import InteractivePopupCard from "./InteractivePopupCard";

async function PopupCardContent() {
  try {
    const [posters, hotspots] = await Promise.all([
      getInteractivePoster(1),
      getPosterHotspots(50),
    ]);

    const poster = posters[0];

    if (!poster) {
      return null;
    }

    return <InteractivePopupCard poster={poster} hotspots={hotspots} />;
  } catch (error) {
    console.error("Error loading popup card:", error);
    return null;
  }
}

export default function PopupCard() {
  return (
    <Suspense
      fallback={
        <div className="hidden md:flex w-full justify-center my-10">
          <div className="w-full h-[420px] md:h-[600px] xl:h-[942px] lg:h-[800px] bg-gray-200 animate-pulse rounded-t-[20px] md:rounded-t-[32px] xl:rounded-t-[50px]" />
        </div>
      }
    >
      <PopupCardContent />
    </Suspense>
  );
}
