"use client";
import { Search, User, Heart, ShoppingCart, Menu, X, Check } from "lucide-react";
import { useState, useEffect, useRef } from "react";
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
    const [isNavbarVisible, setIsNavbarVisible] = useState(true);
    const { itemCount } = useCart();
    const { notification } = useCartNotification();
    const { wishlistItems } = useWishlist();
    const router = useRouter();
    const pathname = usePathname();
    const cartItemCount = itemCount || 0;
    const wishlistCount = wishlistItems?.length || 0;
    const lastScrollY = useRef(0);
    const ticking = useRef(false);

    const handleSearchToggle = () => {
        setSearchOpen(!searchOpen);
    };

    // Check login status on mount and when pathname changes
    useEffect(() => {
        const customerManager = CustomerManager.getInstance();
        const checkLogin = async () => {
            const customer = await customerManager.getCurrentCustomer();
            setIsLoggedIn(!!customer);
        };
        checkLogin();
    }, [pathname]);

    // Listen for custom login/logout events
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

    // Handle body scroll lock for mobile menu
    useEffect(() => {
        if (isMenuOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [isMenuOpen]);

    // Handle scroll-based navbar visibility
    useEffect(() => {
        const handleScroll = () => {
            if (!ticking.current) {
                window.requestAnimationFrame(() => {
                    const currentScrollY = window.scrollY;
                    
                    // Show navbar when scrolling up, hide when scrolling down
                    // Only hide if scrolled past a threshold (e.g., 10px) to avoid flickering at top
                    if (currentScrollY < 10) {
                        // Always show at the top
                        setIsNavbarVisible(true);
                    } else if (currentScrollY > lastScrollY.current) {
                        // Scrolling down - hide navbar
                        setIsNavbarVisible(false);
                    } else {
                        // Scrolling up - show navbar
                        setIsNavbarVisible(true);
                    }
                    
                    lastScrollY.current = currentScrollY;
                    ticking.current = false;
                });
                ticking.current = true;
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        
        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);


    return (
        <>
            {/* Cart Notification */}
            <div className={`fixed top-4 left-1/2 -translate-x-1/2 z-[70] transition-all duration-300 ${notification.show ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'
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

            {/* Spacer to prevent content jump when navbar is fixed (main navbar ~73px + scrolling text navbar ~52px) */}
            <div className="xl:h-[113px] lg:h-[100px] md:h-[96px] h-[80px]" aria-hidden="true" />

            {/* Main Navbar */}
            <nav 
                className={`bg-[#323232] border-b border-[#323232] fixed top-0 left-0 right-0 z-50 transition-transform duration-300 ease-in-out ${
                    isNavbarVisible ? 'translate-y-0' : '-translate-y-full'
                }`}
            >
                <div className="lg:mx-20 px-6 py-4">
                    <div className="flex items-center justify-between">
                        {/* Logo */}
                        <Link href="/" className="z-10">
                            <Logo />
                        </Link>

                        {/* Desktop Navigation Links */}
                        <div className="hidden md:flex gap-8 text-xl font-normal font-inter text-[#FFFFFF] py-4">
                            <Link href="/" className="hover:text-gray-400 transition-colors">
                                Home
                            </Link>
                            <Link href="/shop" className="hover:text-gray-400 transition-colors">
                                Shop
                            </Link>
                            <Link href="/arrivals" className="hover:text-gray-400 transition-colors">
                                New Arrivals
                            </Link>
                            <Link href="/collections" className="hover:text-gray-400 transition-colors">
                                Collection
                            </Link>
                            <Link href="/contact" className="hover:text-gray-400 transition-colors">
                                Contact
                            </Link>
                        </div>

                        {/* Icons */}
                        <div className="flex items-center gap-4 z-10 relative">
                            {/* Search Button */}
                            <button
                                onClick={handleSearchToggle}
                                className="hover:text-gray-400 transition-colors"
                                aria-label="Search"
                            >
                                <Search size={24} className="text-[#FFFFFF]" />
                            </button>

                            <Link
                                href={isLoggedIn ? "/profile" : "/login"}
                                aria-label={isLoggedIn ? "Profile" : "Login"}
                                className="hidden sm:block"
                            >
                                <button className="hover:text-gray-400 transition-colors" aria-label="Profile">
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
                </div>
            </nav>

            {/* Mobile Menu Overlay */}
            {isMenuOpen && (
                <div
                    className="md:hidden fixed inset-0 bg-black/50 z-40"
                    onClick={() => setIsMenuOpen(false)}
                />
            )}

            {/* Mobile Menu Sidebar */}
            <div className={`md:hidden fixed top-0 left-0 h-full w-64 bg-[#323232] z-50 transform transition-transform duration-300 ease-in-out ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="p-6 h-full overflow-y-auto">
                    <div className="flex justify-between items-center mb-8">
                        <Link href="/" onClick={() => setIsMenuOpen(false)}>
                            <Logo />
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
                        <Link
                            href="/"
                            className="hover:text-gray-400 transition-colors py-2"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Home
                        </Link>
                        <Link
                            href="/shop"
                            className="hover:text-gray-400 transition-colors py-2"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Shop
                        </Link>
                        <Link
                            href="/arrivals"
                            className="hover:text-gray-400 transition-colors py-2"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            New Arrivals
                        </Link>
                        <Link
                            href="/collections"
                            className="hover:text-gray-400 transition-colors py-2"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Collection
                        </Link>
                        <Link
                            href="/contact"
                            className="hover:text-gray-400 transition-colors py-2"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            Contact
                        </Link>

                        {/* Mobile-only icons */}
                        <div className="sm:hidden flex gap-6 pt-6 mt-6 border-t border-gray-600">
                            <Link
                                href={isLoggedIn ? "/profile" : "/login"}
                                className="hover:text-gray-400 transition-colors"
                                aria-label={isLoggedIn ? "Profile" : "Login"}
                                onClick={() => setIsMenuOpen(false)}
                            >
                                <User size={24} className="text-[#FFFFFF]" />
                            </Link>
                            <Link
                                href="/wishlist"
                                className="hover:text-gray-400 transition-colors relative"
                                aria-label="Wishlist"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                <Heart size={24} className="text-[#FFFFFF]" />
                                {wishlistCount > 0 && (
                                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium">
                                        {wishlistCount > 9 ? '9+' : wishlistCount}
                                    </span>
                                )}
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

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

            <SearchBar
                isOpen={searchOpen}
                onClose={() => setSearchOpen(false)}
            />
        </>
    );
}