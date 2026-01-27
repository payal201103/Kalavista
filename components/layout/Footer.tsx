import { Facebook, Youtube, Instagram } from 'lucide-react';
import Logo from '../Logo';

export default function Footer() {
    return (
        <footer className="bg-[#323232] text-white py-12 px-6">
            <div className="lg:mx-20">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                    <div>
                        <div className='pb-4'>
                            <Logo />
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            Paint your joy,not just canvas
                        </p>
                        <div className="flex gap-4 mt-6">
                            <a href="#" target='_blank' className="hover:text-gray-300 transition-colors">
                                <Facebook size={24} />
                            </a>
                            <a href="#" target='_blank' className="hover:text-gray-300 transition-colors">
                                <Youtube size={24} />
                            </a>
                            <a href="https://www.instagram.com/kalavista.official?igsh=MXhxZW4zOWtjZWUxaA%3D%3D&utm_source=qr" target='_blank' className="hover:text-gray-300 transition-colors">
                                <Instagram size={24} />
                            </a>
                        </div>
                    </div>

                    {/* Quick Links 1 */}
                    <div>
                        <ul className="space-y-3">
                            <li>
                                <a href="/" className="text-gray-300 hover:text-white transition-colors">
                                    Home
                                </a>
                            </li>
                            <li>
                                <a href="/search" className="text-gray-300 hover:text-white transition-colors">
                                    Search
                                </a>
                            </li>
                            {/* <li>
                                <a href="/about" className="text-gray-300 hover:text-white transition-colors">
                                    About Us
                                </a>
                            </li> */}
                            <li>
                                <a href="/shop" className='text-gray-300 hover:text-white transition-colors'>
                                    Shop
                                </a>
                            </li>
                            <li>
                                <a href="/contact" className="text-gray-300 hover:text-white transition-colors">
                                    Contact
                                </a>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <ul className="space-y-3 mb-6">
                            <li>
                                <a href="/terms-of-service" className="text-gray-300 hover:text-white transition-colors">
                                    Terms & Conditions
                                </a>
                            </li>
                            <li>
                                <a href="/privacy-policy" className="text-gray-300 hover:text-white transition-colors">
                                    Privacy Policy
                                </a>
                            </li>
                            <li>
                                <a href="/shipping-info" className="text-gray-300 hover:text-white transition-colors">
                                    Shipping Policy
                                </a>
                            </li>
                            <li>
                                <a href="/returns-exchanges" className="text-gray-300 hover:text-white transition-colors">
                                    Return Policy
                                </a>
                            </li>
                        </ul>
                    </div>
                    {/* Contact Information */}
                    <div className="text-sm space-y-2">
                        <p>
                            <span className="font-semibold">Email:</span>{' '}
                            <a
                                href="mailto:kalavista.official@gmail.com"
                                className="text-gray-300 hover:text-white"
                            >
                                kalavista.official@gmail.com
                            </a>
                        </p>

                        <p>
                            <span className="font-semibold">WhatsApp:</span>{' '}
                            <a
                                href="https://api.whatsapp.com/send?phone=917703979811"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-gray-300 hover:text-white"
                            >
                                +91 7703979811
                            </a>
                        </p>

                        <p>
                            <span className="font-semibold">Phone:</span>{' '}
                            <a
                                href="tel:+917703979811"
                                className="text-gray-300 hover:text-white"
                            >
                                +91 7703979811
                            </a>
                        </p>

                        <p>
                            <span className="font-semibold">Address:</span>{' '}
                            <a
                                href="https://www.google.com/maps/search/?api=1&query=Noida,Uttar+Pradesh,India,201301"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-gray-300 hover:text-white"
                            >
                                Noida, Uttar Pradesh, India, 201301
                            </a>
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
}