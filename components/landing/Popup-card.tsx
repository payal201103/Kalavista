import { Suspense } from "react";
import { getInteractivePoster, getPosterHotspots } from "@/lib/shopify/interactivePoster";
import InteractivePopupCard from "./InteractivePopupCard";

async function PopupCardContent() {
  const [posters, hotspots] = await Promise.all([
    getInteractivePoster(1),
    getPosterHotspots(50),
  ]);

  const poster = posters[0];

  if (!poster) {
    return <div className="hidden md:block text-center py-10">No interactive poster found</div>;
  }

  return <InteractivePopupCard poster={poster} hotspots={hotspots} />;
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
