import ContactForm from '../../components/ContactForm';

export default function ContactPage() {
    return (
        <>
            {/* Page Title */}
            <div className="flex items-center justify-center border-b py-6 lg:py-10 px-6 lg:mx-20">
                <h1 className="text-[#323232] font-barlow text-4xl lg:text-5xl font-semibold">
                    Contact
                </h1>
            </div>
            {/* Contact Info and Map */}                            
            <div className="px-6 lg:px-20 my-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">

                {/* Google Map Card */}
                <div className="w-full">
                    <div className="rounded-lg overflow-hidden border border-[#888888]">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3683.916900660418!2d72.8194!3d22.5663!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395ef1d9aca0b3f1%3A0xf12d97a6a0d9c5b3!2sKalavista!5e0!3m2!1sen!2sin!4v1700000000000"
                            className="w-full h-[300px] lg:h-[341px]"
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                        ></iframe>
                    </div>
                </div>

                {/* Contact Details Card */}
                <div className="w-full flex flex-col gap-6 text-base lg:text-lg bg-white p-6 rounded-lg shadow-md border border-gray-200 h-[300px] lg:h-[341px]">
                    <div className="flex gap-3">
                        <p className="font-semibold text-[#323232]">Email:</p>
                        <p className="text-gray-700">kalavista@gmail.com</p>
                    </div>

                    <div className="flex gap-3">
                        <p className="font-semibold text-[#323232]">WhatsApp:</p>
                        <p className="text-gray-700">+91 79-12158622</p>
                    </div>

                    <div className="flex gap-3">
                        <p className="font-semibold text-[#323232]">Phone:</p>
                        <p className="text-gray-700">+91 79-12158622</p>
                    </div>

                    <div className="flex gap-3">
                        <p className="font-semibold text-[#323232]">Address:</p>
                        <p className="text-gray-700">
                            Lorem Ipsum is simply dummy text of the printing and typesetting industry.
                        </p>
                    </div>
                </div>
            </div>

            {/* Question heading */}
            <div className="px-6 lg:px-20 my-16 lg:my-20">
                <h2 className="text-2xl md:text-4xl font-bangers font-normal tracking-wide text-[#323232]">
                    DO YOU HAVE ANY QUESTION?
                </h2>
                <p className="text-[#6E6E6E] font-comicNeue font-normal text-base mt-2">
                    Lorem Ipsum is simply dummy text of the printing and typesetting industry.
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