import { Facebook, Linkedin, Youtube, Instagram } from 'lucide-react';
import Logo from '../Logo';

export default function Footer() {
    return (
        <footer className="bg-[#323232] text-white py-12 px-6">
            <div className="lg:mx-20">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-8">
                    {/* Brand Section */}
                    <div>
                        <div className='pb-4'>
                            <Logo />
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed">
                            Lorem Ipsum is simply dummy text of the printing and typesetting industry.
                        </p>
                        {/* Social Icons */}
                        <div className="flex gap-4 mt-6">
                            <a href="#" className="hover:text-gray-300 transition-colors">
                                <Facebook size={24} />
                            </a>
                            <a href="#" className="hover:text-gray-300 transition-colors">
                                <Linkedin size={24} />
                            </a>
                            <a href="#" className="hover:text-gray-300 transition-colors">
                                <Youtube size={24} />
                            </a>
                            <a href="#" className="hover:text-gray-300 transition-colors">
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
                            <li>
                                <a href="/about" className="text-gray-300 hover:text-white transition-colors">
                                    About Us
                                </a>
                            </li>
                            <li>
                                <a href="/contact" className="text-gray-300 hover:text-white transition-colors">
                                    Contact
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Quick Links 2 */}
                    <div>
                        <ul className="space-y-3">
                            <li>
                                <a href="/my-account" className="text-gray-300 hover:text-white transition-colors">
                                    My Account
                                </a>
                            </li>
                            <li>
                                <a href="/wishlist" className="text-gray-300 hover:text-white transition-colors">
                                    My Wishlist
                                </a>
                            </li>
                            <li>
                                <a href="/order" className="text-gray-300 hover:text-white transition-colors">
                                    My Orders
                                </a>
                            </li>
                            <li>
                                <a href="/my-adress" className="text-gray-300 hover:text-white transition-colors">
                                    My Address
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Quick Links 3 & Contact Info */}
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
                                <a href="/cookie-policy" className="text-gray-300 hover:text-white transition-colors">
                                    Refund Policy
                                </a>
                            </li>
                        </ul>
                    </div>
                    {/* Contact Information */}
                    <div className="text-sm space-y-2">
                        <p>
                            <span className="font-semibold">Email:</span>{' '}
                            <a href="mailto:kalavista@gmail.com" className="text-gray-300 hover:text-white">
                                kalavista@gmail.com
                            </a>
                        </p>
                        <p>
                            <span className="font-semibold">WhatsApp:</span>{' '}
                            <span className="text-gray-300">+91 79-12158622</span>
                        </p>
                        <p>
                            <span className="font-semibold">Phone:</span>{' '}
                            <span className="text-gray-300">+91 79-12158622</span>
                        </p>
                        <p>
                            <span className="font-semibold">Address:</span>{' '}
                            <span className="text-gray-300">
                                Lorem Ipsum is simply dummy text of the printing and typesetting industry.
                            </span>
                        </p>
                    </div>
                </div>
            </div>
        </footer>
    );
}