import Image from "next/image";

const whyShopWithUsData = [
  {
    id: 1,
    title: "ART & CRAFT SUPERSTORE",
    description:
      "Explore a huge range of premium art, craft & DIY supplies — curated for artists, students, hobbyists and professionals.",
    icon: "/images/icons/image-1.svg",
    alt: "Art & Craft Superstore Icon",
  },
  {
    id: 2,
    title: "TRUSTED BY CREATORS",
    description:
      "Thousands of creators across India choose Kalavista for quality materials, unique products and reliable service.",
    icon: "/images/icons/image-2.svg",
    alt: "Trusted by Creators Icon",
  },
  {
    id: 3,
    title: "MADE IN INDIA",
    description:
      "We proudly support Indian manufacturing — with a large portion of our products made in India.",
    icon: "/images/icons/image-3.svg",
    alt: "Made in India Icon",
  },
  {
    id: 4,
    title: "QUALITY YOU CAN FEEL",
    description:
      "From pigments to papers to tools — every product is selected to deliver long-lasting performance and great results.",
    icon: "/images/icons/image-4.svg",
    alt: "Quality Products Icon",
  },
  {
    id: 5,
    title: "SPECIALISED COLLECTIONS",
    description:
      "From handmade craft essentials to creative innovations — we bring specialised products for every kind of maker.",
    icon: "/images/icons/image-5.svg",
    alt: "Specialised Collections Icon",
  },
  {
    id: 6,
    title: "DAMAGE EXCHANGE ONLY",
    description:
      "No returns. Exchange is available only if the product is damaged — opening/unboxing video is required for claim approval.",
    icon: "/images/icons/image-6.svg",
    alt: "Damage Exchange Policy Icon",
  },
];

export default function WhyShopWithUs() {
  return (
    <section className="bg-white py-12">
      {/* Heading */}
      <div className="mx-4 md:mx-10 lg:mx-20 px-4 md:px-6">
        <h2 className="text-4xl font-bangers text-[#B50141] mb-2">
          Why Shop With Us?
        </h2>
        <p className="text-sm font-comicNeue text-[#626262]">
          From premium supplies to trusted quality — here’s what makes Kalavista special.
        </p>
      </div>

      {/* Cards */}
      <div className="container mx-auto px-4 md:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {whyShopWithUsData.map((card) => (
            <div
              key={card.id}
              className="border border-r-4 border-b-4 border-black rounded-lg p-6"
            >
              <div className="flex items-start gap-4">
                <Image
                  src={card.icon}
                  alt={card.alt}
                  width={78}
                  height={82}
                  className="object-contain"
                />

                <div>
                  <h1 className="text-[#323232] font-bangers font-normal text-2xl">
                    {card.title}
                  </h1>

                  <p className="text-sm font-comicNeue text-[#626262]">
                    {card.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
