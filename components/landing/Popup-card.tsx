import Image from "next/image";
import { getPopCards } from "@/lib/shopify/popCard";

export default async function PopupCard() {
  const cards = await getPopCards(1);
  const card = cards[0];

  if (!card?.image) {
    return <div>No pop card found</div>;
  }

  return (
    <section className="w-full flex justify-center my-10">
      <div className="w-full">
        <div className="relative overflow-hidden bg-no-repeat bg-center bg-cover h-[420px] md:h-[600px] xl:h-[942px] lg:h-[800px] rounded-t-[20px] md:rounded-t-[32px] xl:rounded-t-[50px]">

          <Image
            src={card.image.url}
            alt={card.image.altText || "Popup Card Image"}
            fill
            sizes="100vw"
            className="object-cover pointer-events-none select-none"
          />

          <div className="relative z-10 flex items-center justify-center h-full">
            <div className="mt-8 md:mt-12 lg:mt-20">
              {/* You can add buttons/text here */}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
