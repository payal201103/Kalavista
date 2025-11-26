export default function WhoToWork() {
    return (
        <section className="relative bg-gradient-to-r from-[#B501411A] to-[#FFC70033] rounded-[40px] border-r-4 border-b-4 my-8 mt-36 border-black p-6 md:p-10 mx-4 md:mx-20 
        flex flex-col md:flex-row items-start md:items-center gap-8">

            <div className="absolute inset-0 -top-40 -left-5 w-56">
                <img src="/images/work.png" alt="" />
            </div>

            {/* Heading + Text */}
            <div className="text-[#323232] max-w-3xl">
                <h1 className="text-3xl md:text-4xl font-bangers font-normal mb-3">
                    Who To Work?
                </h1>
                <p className="text-sm md:text-md font-comicNeue font-normal leading-relaxed">
                    Lorem Ipsum is simply dummy text of the printing and typesetting industry.
                    Lorem Ipsum has been the industry's standard dummy text ever since the 1500s,
                    when an unknown printer took a galley of type and scrambled it to make a type
                    specimen book. It has survived not only five centuries, but also the leap into
                    electronic typesetting, remaining essentially unchanged. It was popularised in
                    the 1960s with the release of Letraset sheets containing Lorem Ipsum passages,
                    and more recently with desktop publishing software like Aldus PageMaker
                    including versions of Lorem Ipsum.
                </p>
            </div>

            {/* Video Section */}
            <div className="w-full flex justify-center md:justify-end">
                <video
                    src="/videos/12963569.mp4"
                    className="w-full max-w-xl md:max-w-2xl rounded-xl shadow-lg"
                    controls
                />
            </div>
        </section>
    );
}
