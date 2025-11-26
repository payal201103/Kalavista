import { Star } from 'lucide-react';

type StarRatingProps = {
    rating: number;
    maxStars?: number;
};

// Star Rating Component
function StarRating({ rating, maxStars = 5 }: StarRatingProps) {
    return (
        <div className="flex gap-0.5">
            {[...Array(maxStars)].map((_, index) => (
                <Star
                    key={index}
                    className={`w-2.5 h-2.5 ${index < rating
                            ? 'fill-black text-black'
                            : 'fill-gray-200 text-gray-200'
                        }`}
                />
            ))}
        </div>
    );
}

export default function CustomerReviews() {
    return (
        <section className="bg-white py-12">
            {/* Heading */}
            <div className="mx-4 sm:mx-10 lg:mx-20 px-2 sm:px-6 lg:px-8">
                <h2 className="text-4xl font-bangers text-[#323232] mb-1">
                    CUSTOMER REVIEWS
                </h2>
                <p className="text-sm font-comicNeue text-[#626262]">
                    Stories of joy, creativity and colourful memories — straight from our customers.
                </p>
            </div>

            {/* Reviews */}
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 mt-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">

                    {/* Card 1 */}
                    <div className="border border-black border-r-4 border-b-4 rounded-xl p-6 shadow-sm bg-white">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gray-200" />
                                <h1 className="text-sm font-barlow text-[#323232]">Alice</h1>
                            </div>
                            <StarRating rating={5} />
                        </div>
                        <p className="font-barlow text-sm text-[#626262] mt-4">
                            Amazing products! Fast delivery.
                        </p>
                    </div>

                    {/* Card 2 */}
                    <div className="border border-black border-r-4 border-b-4 rounded-xl p-6 shadow-sm bg-white">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gray-200" />
                                <h1 className="text-sm font-barlow text-[#323232]">Bob</h1>
                            </div>
                            <StarRating rating={4} />
                        </div>
                        <p className="font-barlow text-sm text-[#626262] mt-4">
                            Great quality and excellent customer service!
                        </p>
                    </div>

                    {/* Card 3 */}
                    <div className="border border-black border-r-4 border-b-4 rounded-xl p-6 shadow-sm bg-white">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gray-200" />
                                <h1 className="text-sm font-barlow text-[#323232]">Charlie</h1>
                            </div>
                            <StarRating rating={3} />
                        </div>
                        <p className="font-barlow text-sm text-[#626262] mt-4">
                            Good product but delivery was a bit slow.
                        </p>
                    </div>

                </div>
            </div>
        </section>
    );
}
