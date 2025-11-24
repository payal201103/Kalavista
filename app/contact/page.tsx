import ContactForm from "../../components/ContactForm";
import { MdEmail, MdPhone, MdLocationOn } from "react-icons/md";
import { FaInstagram, FaFacebook } from "react-icons/fa";

export default function ContactPage() {
	return (
		<>
			{/* Page Title */}
			<div className="flex items-center justify-center border-b py-6 lg:py-10 px-6 lg:mx-20">
				<h1 className="text-[#323232] font-barlow text-4xl lg:text-5xl font-semibold">
					Contact
				</h1>
			</div>
			{/* MAP SECTION (FULL-WIDTH CARD STYLE) */}
			<div className="px-6 lg:px-20 mt-10">
				<div className="w-full h-[280px] md:h-[350px] rounded-xl overflow-hidden border border-gray-300 shadow-sm">
					<iframe
						src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3683.916900660418!2d72.8194!3d22.5663!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395ef1d9aca0b3f1%3A0xf12d97a6a0d9c5b3!2sKalavista!5e0!3m2!1sen!2sin!4v1700000000000"
						className="w-full h-full"
						loading="lazy"
						referrerPolicy="no-referrer-when-downgrade"
					></iframe>
				</div>
			</div>

			{/* CONTACT INFO CARDS */}
			<div className="px-6 lg:px-20 mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
				{/* EMAIL */}
				<div className="flex flex-col items-center gap-2 bg-white shadow-md p-5 rounded-xl border border-gray-200">
					<div className="w-12 h-12 rounded-full bg-[#EDEDED] flex items-center justify-center">
						<MdEmail size={22} className="text-[#323232]" />
					</div>
					<p className="text-[#323232] font-semibold">Email</p>
					<p className="text-gray-600 text-sm text-center">
						kalavista@gmail.com
					</p>
				</div>

				{/* PHONE */}
				<div className="flex flex-col items-center gap-2 bg-white shadow-md p-5 rounded-xl border border-gray-200">
					<div className="w-12 h-12 rounded-full bg-[#EDEDED] flex items-center justify-center">
						<MdPhone size={22} className="text-[#323232]" />
					</div>
					<p className="text-[#323232] font-semibold">Phone</p>
					<p className="text-gray-600 text-sm text-center">+91 79-12158622</p>
				</div>

				{/* INSTAGRAM */}
				<div className="flex flex-col items-center gap-2 bg-white shadow-md p-5 rounded-xl border border-gray-200">
					<div className="w-12 h-12 rounded-full bg-[#EDEDED] flex items-center justify-center">
						<FaInstagram size={22} className="text-[#323232]" />
					</div>
					<p className="text-[#323232] font-semibold">Instagram</p>
					<p className="text-gray-600 text-sm text-center">@kalavista.in</p>
				</div>

				{/* FACEBOOK */}
				<div className="flex flex-col items-center gap-2 bg-white shadow-md p-5 rounded-xl border border-gray-200">
					<div className="w-12 h-12 rounded-full bg-[#EDEDED] flex items-center justify-center">
						<FaFacebook size={22} className="text-[#323232]" />
					</div>
					<p className="text-[#323232] font-semibold">Facebook</p>
					<p className="text-gray-600 text-sm text-center">@kalavista.in</p>
				</div>
			</div>

			{/* ADDRESS CARD */}
			<div className="px-6 lg:px-20 mt-6 flex justify-center">
				<div
					className="bg-white shadow-md p-6 rounded-xl border border-gray-200 text-center 
                                max-w-md flex flex-col items-center gap-3"
				>
					{/* Icon */}
					<div className="w-12 h-12 rounded-full bg-[#EDEDED] flex items-center justify-center">
						<MdLocationOn size={22} className="text-[#323232]" />
					</div>

					{/* Text */}
					<p className="text-gray-600 text-sm text-center">
						Lorem Ipsum is simply dummy text of the printing and typesetting
						industry.
					</p>
				</div>
			</div>

			{/* Question heading */}
			<div className="px-6 lg:px-20 my-16 lg:my-20">
				<h2 className="text-2xl md:text-4xl font-bangers font-normal tracking-wide text-[#323232]">
					DO YOU HAVE ANY QUESTION?
				</h2>
				<p className="text-[#6E6E6E] font-comicNeue font-normal text-base mt-2">
					Lorem Ipsum is simply dummy text of the printing and typesetting
					industry.
				</p>
			</div>

			{/* Contact Form with offset shadow on right and bottom only */}
			<div className="px-6 lg:px-20 my-10 pb-16 flex justify-center">
				<div className="relative w-full max-w-3xl">
					{/* Shadow offset (black) - only on right and bottom */}
					<div className="absolute right-0 bottom-0 w-full h-full rounded-xl bg-black -z-10 translate-x-2 translate-y-2"></div>

					{/* Client form component */}
					<ContactForm />
				</div>
			</div>
		</>
	);
}
