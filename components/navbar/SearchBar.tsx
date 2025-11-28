"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Package, FolderOpen, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDebounce } from "@/hooks/use-debounce";
import Link from "next/link";
import Image from "next/image";
import { ShopifyProduct } from "@/types/shopify";

interface SearchBarProps {
    isOpen: boolean;
    onClose: () => void;
}

interface SearchResult {
    products: ShopifyProduct[];
    collections: Array<{
        id: string;
        title: string;
        handle: string;
        description?: string;
        image?: {
            url: string;
            altText?: string;
        };
    }>;
    total: number;
}

export default function SearchBar({ isOpen, onClose }: SearchBarProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<SearchResult | null>(null);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    // Debounce search query for API calls (300ms delay)
    const debouncedSearchQuery = useDebounce(searchQuery, 300);

    // Focus input when search bar opens
    useEffect(() => {
        if (isOpen && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isOpen]);

    // Handle escape key
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isOpen) {
                onClose();
            }
        };

        document.addEventListener("keydown", handleEscape);
        return () => document.removeEventListener("keydown", handleEscape);
    }, [isOpen, onClose]);

    // Prevent body scroll when search is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
        }
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [isOpen]);

    // Fetch search results dynamically using debounced query
    useEffect(() => {
        const fetchSearchResults = async () => {
            if (!debouncedSearchQuery.trim() || debouncedSearchQuery.length < 2) {
                setSearchResults(null);
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            try {
                const response = await fetch(
                    `/api/search?q=${encodeURIComponent(debouncedSearchQuery.trim())}&limit=6&type=all`
                );
                if (!response.ok) {
                    throw new Error('Failed to fetch search results');
                }
                const data = await response.json();
                setSearchResults(data);
            } catch (error) {
                console.error('Error fetching search results:', error);
                setSearchResults(null);
            } finally {
                setIsLoading(false);
            }
        };

        fetchSearchResults();
    }, [debouncedSearchQuery]);

    // Fetch suggestions for autocomplete
    useEffect(() => {
        const fetchSuggestions = async () => {
            if (!debouncedSearchQuery.trim() || debouncedSearchQuery.length < 2) {
                setSuggestions([]);
                return;
            }

            try {
                const response = await fetch(
                    `/api/suggestions?q=${encodeURIComponent(debouncedSearchQuery.trim())}`
                );
                if (!response.ok) {
                    throw new Error('Failed to fetch suggestions');
                }
                const data = await response.json();
                setSuggestions(data.suggestions || []);
            } catch (error) {
                console.error('Error fetching suggestions:', error);
                setSuggestions([]);
            }
        };

        fetchSuggestions();
    }, [debouncedSearchQuery]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
            onClose();
            setSearchQuery("");
            setSearchResults(null);
            setSuggestions([]);
        }
    };

    const handleClear = () => {
        setSearchQuery("");
        setSearchResults(null);
        setSuggestions([]);
        inputRef.current?.focus();
    };

    const handleSuggestionClick = (suggestion: string) => {
        router.push(`/search?q=${encodeURIComponent(suggestion)}`);
        onClose();
        setSearchQuery('');
        setSearchResults(null);
        setSuggestions([]);
    };

    const handleResultClick = () => {
        onClose();
        setSearchQuery("");
        setSearchResults(null);
        setSuggestions([]);
    };

    const hasResults = searchResults && (searchResults.products.length > 0 || searchResults.collections.length > 0);
    const showSuggestions = suggestions.length > 0 && !hasResults && !isLoading;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                        onClick={onClose}
                    />

                    {/* Search Bar Container */}
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        transition={{ duration: 0.3, ease: "easeOut" }}
                        className="fixed top-0 left-0 right-0 z-50 p-4 md:p-6"
                    >
                        <div className="max-w-4xl mx-auto">
                            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
                                <form onSubmit={handleSearch} className="relative">
                                    <div className="flex items-center gap-3 p-4 md:p-6">
                                        <Search className="w-6 h-6 md:w-7 md:h-7 text-gray-400 flex-shrink-0" />
                                        <input
                                            ref={inputRef}
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search for products, collections..."
                                            className="flex-1 text-lg md:text-xl outline-none text-gray-800 placeholder-gray-400"
                                        />
                                        {isLoading && (
                                            <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                                        )}
                                        {searchQuery && !isLoading && (
                                            <button
                                                type="button"
                                                onClick={handleClear}
                                                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                                                aria-label="Clear search"
                                            >
                                                <X className="w-5 h-5 md:w-6 md:h-6 text-gray-400" />
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={onClose}
                                            className="p-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
                                            aria-label="Close search"
                                        >
                                            <X className="w-6 h-6 md:w-7 md:h-7 text-gray-600" />
                                        </button>
                                    </div>
                                </form>

                                {/* Search Results */}
                                {hasResults && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="border-t border-gray-100 max-h-[60vh] overflow-y-auto"
                                    >
                                        {/* Products Section */}
                                        {searchResults.products.length > 0 && (
                                            <div className="p-4 border-b border-gray-100">
                                                <div className="flex items-center gap-2 mb-3">
                                                    <Package className="w-4 h-4 text-gray-500" />
                                                    <h3 className="text-sm font-semibold text-gray-700">
                                                        Products ({searchResults.products.length})
                                                    </h3>
                                                </div>
                                                <div className="space-y-2">
                                                    {searchResults.products.map((product) => {
                                                        const firstImage = product.images.edges[0]?.node;
                                                        return (
                                                            <Link
                                                                key={product.id}
                                                                href={`/products/${product.handle}`}
                                                                onClick={handleResultClick}
                                                                className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors group"
                                                            >
                                                                {firstImage && (
                                                                    <div className="relative w-12 h-12 flex-shrink-0 rounded-md overflow-hidden bg-gray-100">
                                                                        <Image
                                                                            src={firstImage.url}
                                                                            alt={firstImage.altText || product.title}
                                                                            fill
                                                                            sizes="48px"
                                                                            className="object-cover group-hover:scale-105 transition-transform"
                                                                        />
                                                                    </div>
                                                                )}
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-sm font-medium text-gray-900 truncate group-hover:text-[#323232]">
                                                                        {product.title}
                                                                    </p>
                                                                    <p className="text-xs text-gray-500">
                                                                        ₹{parseFloat(product.priceRange.minVariantPrice.amount).toFixed(2)}
                                                                    </p>
                                                                </div>
                                                            </Link>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}

                                        {/* Collections Section */}
                                        {searchResults.collections.length > 0 && (
                                            <div className="p-4">
                                                <div className="flex items-center gap-2 mb-3">
                                                    <FolderOpen className="w-4 h-4 text-gray-500" />
                                                    <h3 className="text-sm font-semibold text-gray-700">
                                                        Collections ({searchResults.collections.length})
                                                    </h3>
                                                </div>
                                                <div className="space-y-2">
                                                    {searchResults.collections.map((collection) => (
                                                        <Link
                                                            key={collection.id}
                                                            href={`/collections/${collection.handle}`}
                                                            onClick={handleResultClick}
                                                            className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition-colors group"
                                                        >
                                                            {collection.image && (
                                                                <div className="relative w-12 h-12 flex-shrink-0 rounded-md overflow-hidden bg-gray-100">
                                                                    <Image
                                                                        src={collection.image.url}
                                                                        alt={collection.image.altText || collection.title}
                                                                        fill
                                                                        sizes="48px"
                                                                        className="object-cover group-hover:scale-105 transition-transform"
                                                                    />
                                                                </div>
                                                            )}
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-sm font-medium text-gray-900 truncate group-hover:text-[#323232]">
                                                                    {collection.title}
                                                                </p>
                                                                {collection.description && (
                                                                    <p className="text-xs text-gray-500 line-clamp-1">
                                                                        {collection.description}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </Link>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* View All Results */}
                                        {searchQuery.trim() && (
                                            <div className="p-4 border-t border-gray-100 bg-gray-50">
                                                <Link
                                                    href={`/search?q=${encodeURIComponent(searchQuery.trim())}`}
                                                    onClick={handleResultClick}
                                                    className="block text-center text-sm font-medium text-[#323232] hover:text-[#323232]/80 transition-colors"
                                                >
                                                    View all results for "{searchQuery}"
                                                </Link>
                                            </div>
                                        )}
                                    </motion.div>
                                )}

                                {/* Suggestions */}
                                {showSuggestions && (
                                    <motion.ul
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: "auto" }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="border-t border-gray-100 max-h-60 overflow-y-auto"
                                    >
                                        {suggestions.map((suggestion, index) => (
                                            <motion.li
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{
                                                    delay: 0.1 + index * 0.05,
                                                    duration: 0.3,
                                                    ease: "easeOut",
                                                }}
                                                key={index}
                                                onClick={() => handleSuggestionClick(suggestion)}
                                                className="p-4 cursor-pointer hover:bg-gray-100 transition-colors flex items-center gap-2"
                                            >
                                                <Search className="w-4 h-4 text-gray-400" />
                                                <span className="text-sm text-gray-700">{suggestion}</span>
                                            </motion.li>
                                        ))}
                                    </motion.ul>
                                )}

                                {/* No Results */}
                                {!isLoading && searchQuery.trim().length >= 2 && !hasResults && !showSuggestions && (
                                    <div className="p-8 text-center border-t border-gray-100">
                                        <p className="text-gray-500 text-sm">
                                            No results found for "{searchQuery}"
                                        </p>
                                        <Link
                                            href={`/search?q=${encodeURIComponent(searchQuery.trim())}`}
                                            onClick={handleResultClick}
                                            className="mt-2 inline-block text-sm font-medium text-[#323232] hover:text-[#323232]/80 transition-colors"
                                        >
                                            Search anyway
                                        </Link>
                                    </div>
                                )}

                                {/* Helper Text */}
                                {!hasResults && !showSuggestions && !isLoading && searchQuery.trim().length < 2 && (
                                    <motion.p
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.2 }}
                                        className="text-center text-gray-400 text-sm py-4 border-t border-gray-100"
                                    >
                                        Type at least 2 characters to search
                                    </motion.p>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
