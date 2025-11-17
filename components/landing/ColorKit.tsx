export default function ColorKit() {
    return (
        <section className="my-10">
            <div className="relative bg-[#EBEBEB] rounded-3xl mb-24 mx-4 sm:mx-10 lg:mx-20 overflow-hidden p-6">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    {/* Left Image */}
                    <div className="relative w-full h-full">
                        <img
                            src="/images/color-kit/image-1.png"
                            alt="Color kit"
                            className="w-full lg:h-[550px] lg:absolute lg:inset-0 lg:top-0 object-cover rounded-2xl"
                        />
                    </div>

                    {/* Middle Image */}
                    <div className="w-full border rounded-2xl flex items-center justify-center border-[#9F9F9F]">
                        <img
                            src="/images/color-kit/image-2.png"
                            alt=""
                            className="w-full lg:h-[600px] object-cover rounded-2xl"
                        />
                    </div>

                    {/* Right Column (2 images) */}
                    <div className="flex flex-col gap-6">
                        <img
                            src="/images/color-kit/image-2.png"
                            alt=""
                            className="w-full h-[300px] border border-[#9F9F9F] object-cover rounded-2xl"
                        />
                        <img
                            src="/images/color-kit/image-2.png"
                            alt=""
                            className="w-full h-[400px] border border-[#9F9F9F] object-cover rounded-2xl"
                        />
                    </div>

                </div>

            </div>
        </section>
    );
}
