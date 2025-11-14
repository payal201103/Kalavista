export default function AboutUs() {
    return (
        <section className="lg:py-24 py-16 bg-white dark:bg-gray-800">
            <div className="lg:mx-20 px-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-center">

                    <div>
                        <h2 className="text-4xl font-bangers font-normal text-[#323232] dark:text-white mb-6 text-center md:text-left">
                            About Us
                        </h2>
                        <h3 className="text-base font-comicNeue font-normal text-[#6E6E6E] dark:text-gray-100 mb-6">
                            Bringing Imagination to Life in 3D!
                        </h3>
                    </div>

                    <div className="space-y-4">
                        <p className="text-[#6E6E6E] font-comicNeue font-normal text-base dark:text-gray-300">
                            At <span className="font-semibold">Kalavista</span>, we believe that creativity begins with play!
                            We design and craft unique 3D toys that spark imagination and joy in every child.
                            Our small, hand-crafted 3D figures are more than just toys - they are a canvas for creativity.
                        </p>
                        <p className="text-[#6E6E6E] font-comicNeue font-normal text-base dark:text-gray-300">
                            Children can paint, decorate, and personalize each toy, transforming it into their very own masterpiece.
                            Every 3D toy we create encourages hands-on learning, artistic expression, and imaginative storytelling -
                            helping kids explore colors, shapes, and ideas in the most joyful way.
                        </p>
                        <p className="text-[#6E6E6E] font-comicNeue font-normal text-base dark:text-gray-300">
                            Join us on this colorful journey where play meets creativity!
                            At Kalavista, we are dedicated to inspiring the next generation of artists and dreamers,
                            one 3D toy at a time.
                        </p>
                    </div>

                </div>
            </div>
        </section>
    );
}
