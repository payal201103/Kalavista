import Image from 'next/image';
import ModelSection from '../ModelSection';

export default function ColorKit() {
    return (
        <section className="my-10">
            <div className="relative bg-[#EBEBEB] rounded-3xl mx-4 sm:mx-10 lg:mx-20 p-6">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

                    {/* Left Image - Sticky */}
                    <div className="relative">
                        <div className="sticky top-6 h-fit">
                            <Image
                                src="/images/color-kit/image-1.png"
                                alt="Color kit"
                                width={400}
                                height={550}
                                className="w-full h-auto object-cover rounded-2xl"
                                sizes="(max-width: 768px) 100vw, 33vw"
                            />
                        </div>
                    </div>

                    {/* Middle Image */}
                    <div className="w-full border rounded-2xl flex items-center justify-center border-[#9F9F9F]">
                        <ModelSection />
                    </div>

                    <div className="flex flex-col gap-6">
                        <Image
                            src="/images/color-kit/image-2.png"
                            alt="Color kit variant"
                            width={400}
                            height={300}
                            className="w-full h-[300px] border border-[#9F9F9F] object-cover rounded-2xl"
                            sizes="(max-width: 768px) 100vw, 33vw"
                        />
                        <Image
                            src="/images/color-kit/image-2.png"
                            alt="Color kit variant"
                            width={400}
                            height={400}
                            className="w-full h-[400px] border border-[#9F9F9F] object-cover rounded-2xl"
                            sizes="(max-width: 768px) 100vw, 33vw"
                        />
                    </div>

                </div>

            </div>
        </section>
    );
}