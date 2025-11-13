"use client";
import { Search, User, Heart, ShoppingCart, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <>
            <nav className="bg-[#323232] border-b border-[#323232]">
                <div className="lg:mx-20 px-6 py-4">
                    <div className="flex items-center justify-between">
                        {/* Logo */}
                        <div className="text-2xl font-bold text-[#FFFFFF]">
                            Kalavista
                        </div>

                        {/* Desktop Navigation Links */}
                        <div className="hidden md:flex gap-8 text-lg font-medium text-[#FFFFFF]">
                            <a href="/" className="hover:text-gray-400 transition-colors">
                                Home
                            </a>
                            <a href="/products" className="hover:text-gray-400 transition-colors">
                                Shop
                            </a>
                            <a href="/collections" className="hover:text-gray-400 transition-colors">
                                New Arrivals
                            </a>
                            <a href="/cart" className="hover:text-gray-400 transition-colors">
                                Contact
                            </a>
                        </div>

                        {/* Icons */}
                        <div className="flex items-center gap-4">
                            <button className="hidden sm:block hover:text-gray-400 transition-colors" aria-label="Search">
                                <Search size={24} className="text-[#FFFFFF]" />
                            </button>
                            <button className="hidden sm:block hover:text-gray-400 transition-colors" aria-label="Profile">
                                <User size={24} className="text-[#FFFFFF]" />
                            </button>
                            <button className="hidden sm:block hover:text-gray-400 transition-colors" aria-label="Wishlist">
                                <Heart size={24} className="text-[#FFFFFF]" />
                            </button>
                            <button className="hover:text-gray-400 transition-colors" aria-label="Cart">
                                <ShoppingCart size={24} className="text-[#FFFFFF]" />
                            </button>

                            {/* Mobile Menu Button */}
                            <button
                                className="md:hidden hover:text-gray-400 transition-colors"
                                aria-label="Menu"
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                            >
                                {isMenuOpen ? (
                                    <X size={24} className="text-[#FFFFFF]" />
                                ) : (
                                    <Menu size={24} className="text-[#FFFFFF]" />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Mobile Menu Overlay */}
                    {isMenuOpen && (
                        <div
                            className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
                            onClick={() => setIsMenuOpen(false)}
                        />
                    )}

                    {/* Mobile Menu Sidebar */}
                    <div className={`md:hidden fixed top-0 left-0 h-full w-64 bg-[#323232] z-50 transform transition-transform duration-300 ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-8">
                                <div className="text-2xl font-bold text-[#FFFFFF]">
                                    Kalavista
                                </div>
                                <button
                                    onClick={() => setIsMenuOpen(false)}
                                    className="hover:text-gray-400 transition-colors"
                                    aria-label="Close menu"
                                >
                                    <X size={24} className="text-[#FFFFFF]" />
                                </button>
                            </div>

                            <div className="flex flex-col gap-4 text-lg font-medium text-[#FFFFFF]">
                                <a href="/" className="hover:text-gray-400 transition-colors py-2">
                                    Home
                                </a>
                                <a href="/products" className="hover:text-gray-400 transition-colors py-2">
                                    Shop
                                </a>
                                <a href="/collections" className="hover:text-gray-400 transition-colors py-2">
                                    New Arrivals
                                </a>
                                <a href="/cart" className="hover:text-gray-400 transition-colors py-2">
                                    Contact
                                </a>

                                {/* Mobile-only icons */}
                                <div className="sm:hidden flex gap-6 pt-6 mt-6 border-t border-gray-600">
                                    <button className="hover:text-gray-400 transition-colors" aria-label="Search">
                                        <Search size={24} className="text-[#FFFFFF]" />
                                    </button>
                                    <button className="hover:text-gray-400 transition-colors" aria-label="Profile">
                                        <User size={24} className="text-[#FFFFFF]" />
                                    </button>
                                    <button className="hover:text-gray-400 transition-colors" aria-label="Wishlist">
                                        <Heart size={24} className="text-[#FFFFFF]" />
                                    </button>
                                </div>
                            </div>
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