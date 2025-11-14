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
                        <div>{/* icon */}</div>
                        <h1 className="text-[#323232] font-bangers text-2xl mt-4">
                            Quality Products
                        </h1>
                        <p className="text-sm font-comicNeue text-[#626262]">
                            We ensure the highest quality for our products.
                        </p>
                    </div>

                    {/* Card 2 */}
                    <div className="border border-r-4 border-b-4 border-black rounded-lg p-6">
                        <div>{/* icon */}</div>
                        <h1 className="text-[#323232] font-bangers text-2xl mt-4">
                            Customer Support
                        </h1>
                        <p className="text-sm font-comicNeue text-[#626262]">
                            Our team is here to assist you 24/7.
                        </p>
                    </div>

                    {/* Card 3 */}
                    <div className="border border-r-4 border-b-4 border-black rounded-lg p-6">
                        <div>{/* icon */}</div>
                        <h1 className="text-[#323232] font-bangers text-2xl mt-4">
                            Exchange
                        </h1>
                        <p className="text-sm font-comicNeue text-[#626262]">
                            Our team is here to assist you 24/7.
                        </p>
                    </div>

                </div>
            </div>
        </section>
    );
}
