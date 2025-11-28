import VideoSection from "../VideoSection";

export default function WhoToWork() {
	return (
		<section
			className="relative bg-gradient-to-r from-[#B501411A] to-[#FFC70033] rounded-[40px] border-r-4 border-b-4 my-8 mt-36 border-black p-6 md:p-10 mx-4 md:mx-20 
        flex flex-col md:flex-row items-start md:items-center gap-8"
		>
			<div className="absolute inset-0 -top-40 -left-5 w-56">
				<img src="/images/work.png" alt="" />
			</div>

			{/* Heading + Text */}
			<div className="text-[#323232] max-w-3xl">
				<h1 className="text-3xl md:text-4xl font-bangers text-[#B50141] font-normal mb-3">
					Where Creativity Comes Alive!
				</h1>
				<p className="text-sm md:text-md font-comicNeue font-normal leading-relaxed">
					Behind every Kalavista kit is a simple belief — kids don’t just make
					art, they make memories. Our DIY sets are crafted to spark
					imagination, strengthen focus and help little creators proudly say, “I
					made this!” From choosing colours to shaping their own mini worlds,
					children become storytellers through art. Every brushstroke becomes an
					adventure, every shade becomes a feeling, and every finished piece
					becomes a keepsake they’ll treasure.
				</p> <br />
				<p className="text-sm md:text-md font-comicNeue font-normal leading-relaxed">
                    At Kalavista, we design each kit to feel like a journey — one that encourages kids to slow down, explore textures, think creatively and trust their ideas. It’s not just about painting an object; it’s about discovering their creative spark, building confidence and experiencing the joy of making something with their own hands.
                </p>
			</div>

			{/* Video Section */}
			<div className="w-full flex justify-center md:justify-end">
				<VideoSection />
			</div>
		</section>
	);
}
