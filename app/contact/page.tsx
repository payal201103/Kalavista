export default function ContactPage() {
    return (
        <>
            {/* Page Title */}
            <div className="flex items-center justify-center border-b lg:py-10 lg:mx-20">
                <h1 className="text-[#323232] font-barlow text-5xl font-semibold">
                    Contact
                </h1>
            </div>

            <div className="lg:mx-20 my-10 grid grid-cols-1 lg:grid-cols-2 gap-10">

                {/* Google Map */}
                <div className="w-full h-[300px] sm:h-[400px] lg:h-[500px] rounded-lg overflow-hidden shadow-md">
                    <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3683.916900660418!2d72.8194!3d22.5663!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395ef1d9aca0b3f1%3A0xf12d97a6a0d9c5b3!2sKalavista!5e0!3m2!1sen!2sin!4v1700000000000"
                        className="w-full h-full border-0"
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                    ></iframe>
                </div>

                {/* Contact Details */}
                <div className="flex flex-col gap-6 text-lg bg-white p-6 rounded-md shadow-md">
                    <div className="flex gap-3">
                        <p className="font-semibold">Email:</p>
                        <p className="text-gray-700">kalavista@gmail.com</p>
                    </div>

                    <div className="flex gap-3">
                        <p className="font-semibold">WhatsApp:</p>
                        <p className="text-gray-700">+91 79-12158622</p>
                    </div>

                    <div className="flex gap-3">
                        <p className="font-semibold">Phone:</p>
                        <p className="text-gray-700">+91 79-12158622</p>
                    </div>

                    <div className="flex gap-3">
                        <p className="font-semibold">Address:</p>
                        <p className="text-gray-700">
                            Lorem ipsum dolor sit amet consectetur adipisicing elit.
                            Quibusdam, molestias.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
