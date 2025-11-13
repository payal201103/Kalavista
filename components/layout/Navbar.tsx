import { Search, User, Heart, ShoppingCart } from "lucide-react";

export default function Navbar() {
    return (
        <>
            <nav className="bg-[#323232] border-b border-[#323232]">
                <div className="lg:mx-20 px-6 py-6">
                    <div className="flex items-center justify-between">
                        {/* Logo */}
                        <div className="text-2xl font-bold text-[#FFFFFF]">
                            Kalavista
                        </div>

                        {/* Navigation Links */}
                        <div className="flex gap-8 text-lg font-medium text-[#FFFFFF]">
                            <a href="/" className="hover:text-gray-900 transition-colors">
                                Home
                            </a>
                            <a href="/products" className="hover:text-gray-900 transition-colors">
                                Shop
                            </a>
                            <a href="/collections" className="hover:text-gray-900 transition-colors">
                                New Arrivals
                            </a>
                            <a href="/cart" className="hover:text-gray-900 transition-colors">
                                Contact
                            </a>
                        </div>

                        {/* Icons */}
                        <div className="flex items-center gap-4">
                            <button className="hover:text-gray-900 transition-colors" aria-label="Search">
                                <Search size={24} className="text-[#FFFFFF]" />
                            </button>
                            <button className="hover:text-gray-900 transition-colors" aria-label="Profile">
                                <User size={24} className="text-[#FFFFFF]" />
                            </button>
                            <button className="hover:text-gray-900 transition-colors" aria-label="Wishlist">
                                <Heart size={24} className="text-[#FFFFFF]" />
                            </button>
                            <button className="hover:text-gray-900 transition-colors" aria-label="Cart">
                                <ShoppingCart size={24} className="text-[#FFFFFF]" />
                            </button>
                        </div>
                    </div>
                </div>
            </nav>
            {/* Scrolling Text Navbar */}
            <div className="bg-[#B50141] overflow-hidden py-4">
                <style>{`
                    @keyframes scroll {
                        0% {
                            transform: translateX(0);
                        }
                        100% {
                            transform: translateX(-50%);
                        }
                    }
                    .animate-scroll {
                        animation: scroll 20s linear infinite;
                    }
                `}</style>
                <div className="flex whitespace-nowrap animate-scroll">
                    {[...Array(20)].map((_, i) => (
                        <span key={i} className="text-white font-bold text-sm px-8">
                            Kalavista
                        </span>
                    ))}
                </div>
            </div>
        </>
    );
}