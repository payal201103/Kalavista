"use client";
import { Search, User, Heart, ShoppingCart, Menu, X, Check } from "lucide-react";
import { useState, useEffect } from "react";
import { useCart } from "@/contexts/CartProvider";
import { useCartNotification } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import Link from "next/link";
import { CustomerManager } from "@/lib/shopify/customers";

// Demo component with mock data - remove this and use your actual hooks
function useMockCart() {
    const [itemCount, setItemCount] = useState(0);
    return { itemCount };
}

function useMockCartNotification() {
    const [notification, setNotification] = useState({ show: false, productName: "" });

    // Demo: Show notification after 2 seconds
    useEffect(() => {
        const timer = setTimeout(() => {
            setNotification({ show: true, productName: "Classic T-Shirt" });
            setTimeout(() => {
                setNotification({ show: false, productName: "" });
            }, 3000);
        }, 2000);
        return () => clearTimeout(timer);
    }, []);

    return { notification };
}

function useMockWishlist() {
    const [wishlistItems, setWishlistItems] = useState([]);
    return { wishlistItems };
}

export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    // REPLACE THESE WITH YOUR ACTUAL HOOKS:
    const { itemCount } = useCart();
    const { notification } = useCartNotification();
    const { wishlistItems } = useWishlist();

    const cartItemCount = itemCount || 0;
    const wishlistCount = wishlistItems?.length || 0;

    useEffect(() => {
        const customerManager = CustomerManager.getInstance();
        const checkLogin = async () => {
            const customer = await customerManager.getCurrentCustomer();
            setIsLoggedIn(!!customer);
        };
        checkLogin();
    }, []);

    // Prevent body scroll when mobile menu is open
    useEffect(() => {
        if (isMenuOpen) {
            document.body.style.overflow = "hidden";
            document.body.style.height = "100vh";
        } else {
            document.body.style.overflow = "unset";
            document.body.style.height = "auto";
        }
        return () => {
            document.body.style.overflow = "unset";
            document.body.style.height = "auto";
        };
    }, [isMenuOpen]);

    return (
        <>
            {/* Cart Notification - Fixed at top with high z-index */}
            <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-[60] transition-all duration-300 ${notification.show ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'
                }`}>
                <div className="bg-[#323232] text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-lg shadow-lg flex items-center gap-2 sm:gap-3 max-w-[calc(100%-2rem)] sm:max-w-sm mx-auto">
                    <div className="bg-white rounded-full p-1 flex-shrink-0">
                        <Check className="w-3 h-3 sm:w-4 sm:h-4 text-[#323232]" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="font-medium text-xs sm:text-sm">Added to cart!</p>
                        {notification.productName && (
                            <p className="text-[10px] sm:text-xs opacity-90 truncate">
                                {notification.productName}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            <nav className="bg-[#323232] border-b border-[#323232] sticky top-0 z-50">
                <div className="lg:mx-20 px-6 py-4">
                    <div className="flex items-center justify-between">
                        {/* Logo */}
                        <Link href="/">
                            <div className="text-2xl font-bold font-roboto text-[#FFFFFF]">
                                Kalavista
                            </div>
                        </Link>

                        {/* Desktop Navigation Links */}
                        <div className="hidden md:flex gap-8 text-xl font-normal font-inter text-[#FFFFFF] py-4">
                            <Link href="/" className="hover:text-gray-400 transition-colors">
                                Home
                            </Link>
                            <Link href="/products" className="hover:text-gray-400 transition-colors">
                                Shop
                            </Link>
                            <Link href="/arrivals" className="hover:text-gray-400 transition-colors">
                                New Arrivals
                            </Link>
                            <Link href="/collections">
                                Collection
                            </Link>
                            <Link href="/contact" className="hover:text-gray-400 transition-colors">
                                Contact
                            </Link>
                        </div>

                        {/* Icons */}
                        <div className="flex items-center gap-4">
                            <Link href="/search">
                                <button className="hidden sm:block hover:text-gray-400 transition-colors" aria-label="Search">
                                    <Search size={24} className="text-[#FFFFFF]" />
                                </button>
                            </Link>
                            <Link
                                href={isLoggedIn ? "/profile" : "/login"}
                                aria-label={isLoggedIn ? "Profile" : "Login"}
                            >
                                <button className="hidden sm:block hover:text-gray-400 transition-colors" aria-label="Profile">
                                    <User size={24} className="text-[#FFFFFF]" />
                                </button>
                            </Link>
                            <Link
                                href="/wishlist"
                                className="hidden sm:block hover:text-gray-400 transition-colors relative"
                                aria-label="Wishlist"
                            >
                                <Heart size={24} className="text-[#FFFFFF]" />
                                {wishlistCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                                        {wishlistCount > 9 ? '9+' : wishlistCount}
                                    </span>
                                )}
                            </Link>
                            <Link
                                href="/cart"
                                className="hover:text-gray-400 transition-colors relative"
                                aria-label="Cart"
                            >
                                <ShoppingCart size={24} className="text-[#FFFFFF]" />
                                {cartItemCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                                        {cartItemCount > 9 ? '9+' : cartItemCount}
                                    </span>
                                )}
                            </Link>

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
                                <Link href="/">
                                    <div className="text-2xl font-bold text-[#FFFFFF]">
                                        Kalavista
                                    </div>
                                </Link>
                                <button
                                    onClick={() => setIsMenuOpen(false)}
                                    className="hover:text-gray-400 transition-colors"
                                    aria-label="Close menu"
                                >
                                    <X size={24} className="text-[#FFFFFF]" />
                                </button>
                            </div>

                            <div className="flex flex-col gap-4 text-lg font-medium text-[#FFFFFF]">
                                <Link href="/" className="hover:text-gray-400 transition-colors py-2">
                                    Home
                                </Link>
                                <Link href="/shop" className="hover:text-gray-400 transition-colors py-2">
                                    Shop
                                </Link>
                                <Link href="/collections" className="hover:text-gray-400 transition-colors py-2">
                                    New Arrivals
                                </Link>
                                <Link href="/contact" className="hover:text-gray-400 transition-colors py-2">
                                    Contact
                                </Link>

                                {/* Mobile-only icons */}
                                <div className="sm:hidden flex gap-6 pt-6 mt-6 border-t border-gray-600">
                                    <button className="hover:text-gray-400 transition-colors" aria-label="Search">
                                        <Search size={24} className="text-[#FFFFFF]" />
                                    </button>
                                    <Link
                                        href={isLoggedIn ? "/profile" : "/login"}
                                        aria-label={isLoggedIn ? "Profile" : "Login"}
                                        className="hover:text-gray-400 transition-colors"
                                    >
                                        <User size={24} className="text-[#FFFFFF]" />
                                    </Link>
                                    <a href="/wishlist" className="hover:text-gray-400 transition-colors relative" aria-label="Wishlist">
                                        <Heart size={24} className="text-[#FFFFFF]" />
                                        {wishlistCount > 0 && (
                                            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                                                {wishlistCount > 9 ? '9+' : wishlistCount}
                                            </span>
                                        )}
                                    </a>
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
                        <span key={i} className="text-white font-roboto font-bold text-base px-8">
                            Kalavista
                        </span>
                    ))}
                </div>
            </div>
        </>
    );
}