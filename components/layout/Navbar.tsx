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
import { useDebounce } from '@/hooks/use-debounce';
import ProductCard from '@/components/product/product-card';
import SearchBar from "../navbar/SearchBar";

export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const { itemCount } = useCart();
    const { notification } = useCartNotification();
    const { wishlistItems } = useWishlist();
    const router = useRouter();
    const pathname = usePathname();
    const cartItemCount = itemCount || 0;
    const wishlistCount = wishlistItems?.length || 0;

    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<any[]>([]);
    const [isSearching, setIsSearching] = useState(false);

    const searchInputRef = useRef<HTMLInputElement>(null);
    const searchContainerRef = useRef<HTMLDivElement>(null);

    const debouncedSearchQuery = useDebounce(searchQuery, 300);

    const handleSearchToggle = () => {
        setSearchOpen(!searchOpen);
        if (!searchOpen) {
            setTimeout(() => {
                searchInputRef.current?.focus();
            }, 100);
        } else {
            setSearchQuery('');
            setSearchResults([]);
        }
    };

    useEffect(() => {
        const fetchSearchResults = async () => {
            if (!debouncedSearchQuery.trim()) {
                setSearchResults([]);
                return;
            }

            setIsSearching(true);
            try {
                const response = await fetch(`/api/search?q=${encodeURIComponent(debouncedSearchQuery.trim())}&limit=10`);
                if (!response.ok) {
                    throw new Error('Failed to fetch search results');
                }
                const data = await response.json();
                setSearchResults(data.products || []);
            } catch (error) {
                console.error('Error fetching search results:', error);
                setSearchResults([]);
            } finally {
                setIsSearching(false);
            }
        };

        fetchSearchResults();
    }, [debouncedSearchQuery]);

    // Close search when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
                setIsSearchOpen(false);
            }
        };

        if (isSearchOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isSearchOpen]);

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

    // Close search when clicking on a product card
    const handleProductClick = () => {
        setIsSearchOpen(false);
        setSearchQuery('');
        setSearchResults([]);
    };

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

            {/* Main Navbar */}
            <nav className="bg-[#323232] border-b border-[#323232] sticky top-0 z-50">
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
                            {/* Search with Dropdown */}
                            <div ref={searchContainerRef} className="relative">
                                <button
                                    onClick={handleSearchToggle}
                                    className="hover:text-gray-400 transition-colors"
                                    aria-label="Search"
                                >
                                    <Search size={24} className="text-[#FFFFFF]" />
                                </button>

                                {/* Search Dropdown */}
                                {isSearchOpen && (
                                    <div className="absolute right-0 top-full mt-2 w-[90vw] sm:w-[500px] bg-white rounded-lg shadow-2xl overflow-hidden">
                                        {/* Search Input */}
                                        <div className="flex items-center gap-3 p-4 border-b border-gray-200">
                                            <Search className="h-5 w-5 text-gray-400 flex-shrink-0" />
                                            <input
                                                ref={searchInputRef}
                                                type="text"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                placeholder="Search for products..."
                                                className="flex-1 border-none focus:ring-0 text-base outline-none text-gray-900"
                                            />
                                        </div>

                                        {/* Search Results */}
                                        <div className="max-h-[70vh] overflow-y-auto">
                                            {isSearching ? (
                                                <div className="text-center py-8">
                                                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#323232] mx-auto mb-2"></div>
                                                    <p className="text-gray-500 text-sm">Searching...</p>
                                                </div>
                                            ) : searchResults.length > 0 ? (
                                                <div className="p-4">
                                                    <p className="text-sm text-gray-500 mb-3">{searchResults.length} results found</p>
                                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                                        {searchResults.map((product) => (
                                                            <div key={product.id} onClick={handleProductClick}>
                                                                <ProductCard product={product} />
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            ) : searchQuery ? (
                                                <div className="text-center py-12 px-4">
                                                    <p className="text-gray-500 text-base mb-1">No products found</p>
                                                    <p className="text-gray-400 text-sm">Try a different search term</p>
                                                </div>
                                            ) : (
                                                <div className="text-center py-12 px-4">
                                                    <Search className="h-10 w-10 text-gray-300 mx-auto mb-3" />
                                                    <p className="text-gray-500 text-sm">Start typing to search products</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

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
                onClose={() => {
                    setSearchOpen(false);
                    setSearchQuery('');
                    setSearchResults([]);
                }}
            />
        </>
    );
}