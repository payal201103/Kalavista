"use client";
import { Search, User, Heart, ShoppingCart, Menu, X, Check } from "lucide-react";
import { useState, useEffect } from "react";
import { useCart } from "@/contexts/CartProvider";
import { useCartNotification } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { CustomerManager } from "@/lib/shopify/customers";
import Logo from "../Logo";
import SearchBar from "../navbar/SearchBar";

export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);

    const { itemCount } = useCart();
    const { notification } = useCartNotification();
    const { wishlistItems } = useWishlist();
    const pathname = usePathname();

    const cartItemCount = itemCount || 0;
    const wishlistCount = wishlistItems?.length || 0;

    const handleSearchToggle = () => {
        setSearchOpen(!searchOpen);
    };

    useEffect(() => {
        const customerManager = CustomerManager.getInstance();
        const checkLogin = async () => {
            const customer = await customerManager.getCurrentCustomer();
            setIsLoggedIn(!!customer);
        };
        checkLogin();
    }, [pathname]);

    useEffect(() => {
        const handleAuthChange = () => {
            const customerManager = CustomerManager.getInstance();
            customerManager.getCurrentCustomer().then(customer => {
                setIsLoggedIn(!!customer);
            });
        };

        window.addEventListener('user-logged-in', handleAuthChange);
        window.addEventListener('user-logged-out', handleAuthChange);

        return () => {
            window.removeEventListener('user-logged-in', handleAuthChange);
            window.removeEventListener('user-logged-out', handleAuthChange);
        };
    }, []);

    useEffect(() => {
        document.body.style.overflow = isMenuOpen ? "hidden" : "";
        return () => { document.body.style.overflow = ""; };
    }, [isMenuOpen]);

    return (
        <>
            {/* Cart Notification */}
            <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-[70] transition-all duration-300 ${notification.show ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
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

            {/* Spacer */}
            <div className="xl:h-[113px] lg:h-[100px] md:h-[96px] h-[80px]" aria-hidden="true" />

            {/* Main Navbar */}
            <nav className="bg-[#323232] border-b border-[#323232] fixed top-0 left-0 right-0 z-50">
                <div className="lg:mx-20 px-6 py-4">
                    <div className="flex items-center justify-between">

                        {/* Logo */}
                        <Link href="/" className="z-10">
                            <Logo />
                        </Link>

                        {/* DESKTOP ROUTES (only lg and above) */}
                        <div className="hidden lg:flex gap-8 text-xl font-normal font-inter text-[#FFFFFF] py-4">
                            <Link href="/" className="hover:text-gray-300">Home</Link>
                            <Link href="/shop" className="hover:text-gray-300">Shop</Link>
                            <Link href="/arrivals" className="hover:text-gray-300">New Arrivals</Link>
                            <Link href="/collections" className="hover:text-gray-300">Collections</Link>
                            <Link href="/contact" className="hover:text-gray-300">Contact</Link>
                        </div>

                        {/* ICONS + MOBILE MENU BUTTON */}
                        <div className="flex items-center gap-4 z-10 relative">
                            <button onClick={handleSearchToggle}>
                                <Search size={24} className="text-white" />
                            </button>

                            <Link href={isLoggedIn ? "/profile" : "/login"} className="hidden sm:block">
                                <User size={24} className="text-white" />
                            </Link>

                            <Link href="/wishlist" className="hidden sm:block relative">
                                <Heart size={24} className="text-white" />
                                {wishlistCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                        {wishlistCount > 9 ? "9+" : wishlistCount}
                                    </span>
                                )}
                            </Link>

                            <Link href="/cart" className="relative">
                                <ShoppingCart size={24} className="text-white" />
                                {cartItemCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                                        {cartItemCount > 9 ? "9+" : cartItemCount}
                                    </span>
                                )}
                            </Link>

                            {/* MOBILE/TABLET MENU BUTTON (only below lg) */}
                            <button
                                className="lg:hidden"
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                            >
                                {isMenuOpen ? (
                                    <X size={24} className="text-white" />
                                ) : (
                                    <Menu size={24} className="text-white" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* OVERLAY (only mobile/tablet) */}
            {isMenuOpen && (
                <div className="lg:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setIsMenuOpen(false)} />
            )}

            {/* MOBILE/TABLET SIDEBAR */}
            <div className={`lg:hidden fixed top-0 left-0 h-full w-64 bg-[#323232] z-50 transform transition-transform duration-300 ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-6">
                    <div className="flex justify-between items-center mb-8">
                        <Logo />
                        <X size={24} className="text-white" onClick={() => setIsMenuOpen(false)} />
                    </div>

                    <div className="flex flex-col gap-4 text-white text-lg">
                        <Link href="/" onClick={() => setIsMenuOpen(false)}>Home</Link>
                        <Link href="/shop" onClick={() => setIsMenuOpen(false)}>Shop</Link>
                        <Link href="/arrivals" onClick={() => setIsMenuOpen(false)}>New Arrivals</Link>
                        <Link href="/collections" onClick={() => setIsMenuOpen(false)}>Collections</Link>
                        <Link href="/contact" onClick={() => setIsMenuOpen(false)}>Contact</Link>

                        {/* Mobile-only icons */}
                        <div className="sm:hidden flex gap-6 pt-6 border-t border-gray-600 mt-6">
                            <Link href={isLoggedIn ? "/profile" : "/login"}>
                                <User size={24} className="text-white" />
                            </Link>

                            <Link href="/wishlist" className="relative">
                                <Heart size={24} className="text-white" />
                                {wishlistCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                                        {wishlistCount > 9 ? "9+" : wishlistCount}
                                    </span>
                                )}
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* SCROLLING TEXT BAR */}
            <div className="bg-[#B50141] overflow-hidden py-4">
                <style>{`
                    @keyframes scroll {
                        0% { transform: translateX(0); }
                        100% { transform: translateX(-50%); }
                    }
                    .animate-scroll { animation: scroll 20s linear infinite; }
                `}</style>
                <div className="flex whitespace-nowrap animate-scroll">
                    {[...Array(20)].map((_, i) => (
                        <span key={i} className="text-white font-roboto font-bold text-base px-8">
                            Kalavista
                        </span>
                    ))}
                </div>
            </div>

            <SearchBar isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
        </>
    );
}
