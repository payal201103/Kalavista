"use client";
import { Search, User, Heart, ShoppingCart, Menu, X, Check } from "lucide-react";
import { useState, useEffect } from "react";
import { useCart } from "@/contexts/CartProvider";
import { useCartNotification } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import Link from "next/link";
import { usePathname } from "next/navigation";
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

            {/* Spacer - Responsive Heights */}
            <div className="h-[64px] sm:h-[80px] md:h-[96px] lg:h-[100px] xl:h-[113px]" aria-hidden="true" />

            {/* Main Navbar */}
            <nav className="bg-[#323232] border-b border-[#323232] fixed top-0 left-0 right-0 z-50">
                <div className="mx-auto px-3 sm:px-4 md:px-6 lg:mx-20 py-2.5 sm:py-3 md:py-4">
                    <div className="flex items-center justify-between">

                        {/* Logo - Responsive sizing */}
                        <Link href="/" className="z-10 flex-shrink-0">
                            <div className="scale-75 sm:scale-90 md:scale-100 origin-left">
                                <Logo />
                            </div>
                        </Link>

                        {/* DESKTOP ROUTES (only lg and above) */}
                        <div className="hidden lg:flex gap-6 xl:gap-8 text-base xl:text-xl font-normal font-inter text-[#FFFFFF] py-4">
                            <Link href="/" className="hover:text-gray-300 transition-colors">Home</Link>
                            <Link href="/shop" className="hover:text-gray-300 transition-colors">Shop</Link>
                            <Link href="/arrivals" className="hover:text-gray-300 transition-colors">New Arrivals</Link>
                            <Link href="/collections" className="hover:text-gray-300 transition-colors">Collections</Link>
                            <Link href="/contact" className="hover:text-gray-300 transition-colors">Contact</Link>
                        </div>

                        {/* ICONS + MOBILE MENU BUTTON */}
                        <div className="flex items-center gap-2.5 sm:gap-3 md:gap-4 z-10 relative">
                            <button
                                onClick={handleSearchToggle}
                                className="p-1 hover:opacity-80 transition-opacity"
                                aria-label="Search"
                            >
                                <Search size={20} className="text-white sm:w-6 sm:h-6" />
                            </button>

                            <Link
                                href={isLoggedIn ? "/profile" : "/login"}
                                className="hidden sm:block p-1 hover:opacity-80 transition-opacity"
                                aria-label="User account"
                            >
                                <User size={20} className="text-white sm:w-6 sm:h-6" />
                            </Link>

                            <Link
                                href="/wishlist"
                                className="hidden sm:block relative p-1 hover:opacity-80 transition-opacity"
                                aria-label="Wishlist"
                            >
                                <Heart size={20} className="text-white sm:w-6 sm:h-6" />
                                {wishlistCount > 0 && (
                                    <span className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 bg-red-500 text-white text-[10px] sm:text-xs rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center font-medium">
                                        {wishlistCount > 9 ? "9+" : wishlistCount}
                                    </span>
                                )}
                            </Link>

                            <Link
                                href="/cart"
                                className="relative p-1 hover:opacity-80 transition-opacity"
                                aria-label="Shopping cart"
                            >
                                <ShoppingCart size={20} className="text-white sm:w-6 sm:h-6" />
                                {cartItemCount > 0 && (
                                    <span className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 bg-red-500 text-white text-[10px] sm:text-xs rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center font-medium">
                                        {cartItemCount > 9 ? "9+" : cartItemCount}
                                    </span>
                                )}
                            </Link>

                            {/* MOBILE/TABLET MENU BUTTON (only below lg) */}
                            <button
                                className="lg:hidden p-1 hover:opacity-80 transition-opacity"
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                aria-label="Toggle menu"
                            >
                                {isMenuOpen ? (
                                    <X size={20} className="text-white sm:w-6 sm:h-6" />
                                ) : (
                                    <Menu size={20} className="text-white sm:w-6 sm:h-6" />
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* OVERLAY (only mobile/tablet) */}
            {isMenuOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
                    onClick={() => setIsMenuOpen(false)}
                />
            )}

            {/* MOBILE/TABLET SIDEBAR */}
            <div className={`lg:hidden fixed top-0 left-0 h-full w-full bg-[#323232] z-50 transform transition-transform duration-300 ease-in-out shadow-xl ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-4 sm:p-6 h-full">
                    <div className="flex justify-between items-center mb-6 sm:mb-8">
                        <div className="scale-90 sm:scale-100 origin-left">
                            <Logo />
                        </div>
                        <button
                            onClick={() => setIsMenuOpen(false)}
                            className="p-1 hover:opacity-80 transition-opacity"
                            aria-label="Close menu"
                        >
                            <X size={24} className="text-white" />
                        </button>
                    </div>

                    <div className="flex flex-col gap-3 sm:gap-4 text-white">
                        <Link
                            href="/"
                            onClick={() => setIsMenuOpen(false)}
                            className="text-base sm:text-lg hover:text-gray-300 transition-colors py-2 px-2 rounded-md hover:bg-white/10"
                        >
                            Home
                        </Link>
                        <Link
                            href="/shop"
                            onClick={() => setIsMenuOpen(false)}
                            className="text-base sm:text-lg hover:text-gray-300 transition-colors py-2 px-2 rounded-md hover:bg-white/10"
                        >
                            Shop
                        </Link>
                        <Link
                            href="/arrivals"
                            onClick={() => setIsMenuOpen(false)}
                            className="text-base sm:text-lg hover:text-gray-300 transition-colors py-2 px-2 rounded-md hover:bg-white/10"
                        >
                            New Arrivals
                        </Link>
                        <Link
                            href="/collections"
                            onClick={() => setIsMenuOpen(false)}
                            className="text-base sm:text-lg hover:text-gray-300 transition-colors py-2 px-2 rounded-md hover:bg-white/10"
                        >
                            Collections
                        </Link>
                        <Link
                            href="/contact"
                            onClick={() => setIsMenuOpen(false)}
                            className="text-base sm:text-lg hover:text-gray-300 transition-colors py-2 px-2 rounded-md hover:bg-white/10"
                        >
                            Contact
                        </Link>
                        <div className="sm:hidden flex gap-6 pt-6 border-t border-gray-600 mt-6">
                            <Link
                                href={isLoggedIn ? "/profile" : "/login"}
                                onClick={() => setIsMenuOpen(false)}
                                className="hover:opacity-80 transition-opacity"
                                aria-label="User account"
                            >
                                <User size={24} className="text-white" />
                            </Link>

                            <Link
                                href="/wishlist"
                                onClick={() => setIsMenuOpen(false)}
                                className="relative hover:opacity-80 transition-opacity"
                                aria-label="Wishlist"
                            >
                                <Heart size={24} className="text-white" />
                                {wishlistCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-medium">
                                        {wishlistCount > 9 ? "9+" : wishlistCount}
                                    </span>
                                )}
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
            <div className="bg-[#B50141] overflow-hidden py-2 sm:py-3 md:py-4">
                <style>{`
                        @keyframes marquee {
                            0% {
                                transform: translateX(0);
                            }
                            100% {
                                transform: translateX(-50%);
                            }

                            .marquee {
                             display: flex;
                             width: max-content;
                             animation: marquee 60s linear infinite;
                            }
                        `}</style>

                <div className="relative w-full overflow-hidden">
                    <div className="marquee whitespace-nowrap">
                        {/* First set */}
                        {[...Array(20)].map((_, i) => (
                            <span
                                key={`first-${i}`}
                                className="text-white font-roboto font-bold text-xs sm:text-sm md:text-base px-4 sm:px-6 md:px-8"
                            >
                                Kalavista
                            </span>
                        ))}

                        {/* Duplicate set */}
                        {[...Array(20)].map((_, i) => (
                            <span
                                key={`second-${i}`}
                                className="text-white font-roboto font-bold text-xs sm:text-sm md:text-base px-4 sm:px-6 md:px-8"
                            >
                                Kalavista
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            <SearchBar isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
        </>
    );
}