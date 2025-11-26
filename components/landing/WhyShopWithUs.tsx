import Image from "next/image";

export default function WhyShopWithUs() {
    return (
        <section className="bg-white py-12">
            {/* Heading */}
            <div className="mx-4 sm:mx-10 lg:mx-20 px-4 sm:px-6 lg:px-8">
                <h2 className="text-4xl font-bangers text-[#323232] mb-2">
                    Why Shop With Us?
                </h2>
                <p className="text-sm font-comicNeue text-[#626262]">
                    Lorem Ipsum is simply dummy text of the printing and typesetting industry.
                </p>
            </div>

            {/* Cards */}
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 mt-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

                    {/* Card 1 - Art Cart Hub (updated) */}
                    <div className="border border-r-4 border-b-4 border-black rounded-lg p-6">
                        <div className="flex items-start gap-4">
                            <Image
                                src="/images/icons/image-1.svg"
                                alt="Art Cart Hub Icon"
                                width={78}
                                height={82}
                                className="object-contain"
                            />
                            <div>
                                <h1 className="text-[#323232] font-bangers font-normal text-2xl">
                                    ART CART HUB
                                </h1>
                                <p className="text-sm font-comicNeue text-[#626262]">
                                    {/* We showcase handcrafted art and support independent creators. */}
                                    India's most trusted and largest provider of premium art and craft supplies, offering over 10,000 products both in physical stores and online.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Card 2 - Rural Woman Employment (updated) */}
                    <div className="border border-r-4 border-b-4 border-black rounded-lg p-6">
                        <div className="flex items-start gap-4">
                            <Image
                                src="/images/icons/image-2.svg"
                                alt="Rural Woman Employment Icon"
                                width={78}
                                height={82}
                                className="object-contain"
                            />
                            <div>
                                <h1 className="text-[#323232] font-bangers text-2xl">
                                    RURAL WOMAN EMPLOYMENT
                                </h1>
                                <p className="text-sm font-comicNeue text-[#626262]">
                                    {/* Empowering rural women with sustainable livelihoods. */}
                                    Over 3000+ women in rural areas are employed with Itsy Bitsy, both directly and indirectly
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Card 3 - Made in India (updated) */}
                    <div className="border border-r-4 border-b-4 border-black rounded-lg p-6">
                        <div className="flex items-start gap-4">
                            <Image
                                src="/images/icons/image-3.svg"
                                alt="Made in India Icon"
                                width={78}
                                height={82}
                                className="object-contain"
                            />
                            <div>
                                <h1 className="text-[#323232] font-bangers text-2xl">
                                    MADE IN INDIA
                                </h1>
                                <p className="text-sm font-comicNeue text-[#626262]">
                                    {/* Proudly crafted in India using local talent. */}
                                    More than 70% of Products are Proudly Made in India
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Card 4 - Manufactures (new) */}
                    <div className="border border-r-4 border-b-4 border-black rounded-lg p-6">
                        <div className="flex items-start gap-4">
                            <Image
                                src="/images/icons/image-4.svg"
                                alt="Manufactures Icon"
                                width={78}
                                height={82}
                                className="object-contain"
                            />
                            <div>
                                <h1 className="text-[#323232] font-bangers text-2xl">
                                    MANUFACTURES
                                </h1>
                                <p className="text-sm font-comicNeue text-[#626262]">
                                    {/* Quality manufacturing with ethical practices. */}
                                    We are pioneers in the art and craft retail industry in India, known for our high quality and affordable products
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Card 5 - Specialised (new) */}
                    <div className="border border-r-4 border-b-4 border-black rounded-lg p-6">
                        <div className="flex items-start gap-4">
                            <Image
                                src="/images/icons/image-5.svg"
                                alt="Specialised Icon"
                                width={78}
                                height={82}
                                className="object-contain"
                            />
                            <div>
                                <h1 className="text-[#323232] font-bangers text-2xl">
                                    SPECIALISED
                                </h1>
                                <p className="text-sm font-comicNeue text-[#626262]">
                                    {/* Specialised products tailored to customer needs. */}
                                    We specialize in creating handcrafted flowers from recycled cotton paper.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Card 6 - Exchange (new) */}
                    <div className="border border-r-4 border-b-4 border-black rounded-lg p-6">
                        <div className="flex items-start gap-4">
                            <Image
                                src="/images/icons/image-6.svg"
                                alt="Exchange Icon"
                                width={78}
                                height={82}
                                className="object-contain"
                            />
                            <div>
                                <h1 className="text-[#323232] font-bangers text-2xl">
                                    EXCHANGE
                                </h1>
                                <p className="text-sm font-comicNeue text-[#626262]">
                                    Easy returns and exchanges for your peace of mind.
                                </p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}