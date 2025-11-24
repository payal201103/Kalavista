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

                    {/* Card 1 */}
                    <div className="border border-r-4 border-b-4 border-black rounded-lg p-6">
                        <div className="flex items-start gap-4">
                            {/* Icon */}
                            <Image
                                src="/images/icons/quality.svg"
                                alt="Quality Icon"
                                width={64}
                                height={64}
                                className="object-contain"
                            />
                            
                            {/* Text */}
                            <div>
                                <h1 className="text-[#323232] font-bangers text-2xl">
                                    Quality Products
                                </h1>
                                <p className="text-sm font-comicNeue text-[#626262]">
                                    We ensure the highest quality for our products.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Card 2 */}
                    <div className="border border-r-4 border-b-4 border-black rounded-lg p-6">
                        <div className="flex items-start gap-4">
                            {/* Icon */}
                            <Image
                                src="/images/icons/support.svg"
                                alt="Customer Support Icon"
                                width={64}
                                height={64}
                                className="object-contain"
                            />

                            {/* Text */}
                            <div>
                                <h1 className="text-[#323232] font-bangers text-2xl">
                                    Customer Support
                                </h1>
                                <p className="text-sm font-comicNeue text-[#626262]">
                                    Our team is here to assist you 24/7.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Card 3 */}
                    <div className="border border-r-4 border-b-4 border-black rounded-lg p-6">
                        <div className="flex items-start gap-4">
                            {/* Icon */}
                            <Image
                                src="/images/icons/exchange.svg"
                                alt="Exchange Icon"
                                width={64}
                                height={64}
                                className="object-contain"
                            />

                            {/* Text */}
                            <div>
                                <h1 className="text-[#323232] font-bangers text-2xl">
                                    Exchange
                                </h1>
                                <p className="text-sm font-comicNeue text-[#626262]">
                                    Our team is here to assist you 24/7.
                                </p>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </section>
    );
}
