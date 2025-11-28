"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDebounce } from "@/hooks/use-debounce";

interface SearchBarProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function SearchBar({ isOpen, onClose }: SearchBarProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [suggestions, setSuggestions] = useState<string[]>([]); // New state for suggestions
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

    // Fetch suggestions dynamically using debounced query
    useEffect(() => {
        const fetchSuggestions = async () => {
            if (debouncedSearchQuery.trim()) {
                try {
                    const response = await fetch(`/api/suggestions?q=${encodeURIComponent(debouncedSearchQuery.trim())}`);
                    if (!response.ok) {
                        throw new Error('Failed to fetch suggestions');
                    }
                    const data = await response.json();
                    setSuggestions(data.suggestions || []);
                } catch (error) {
                    console.error('Error fetching suggestions:', error);
                    setSuggestions([]);
                }
            } else {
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
            setSuggestions([]);
        }
    };

    const handleClear = () => {
        setSearchQuery("");
        inputRef.current?.focus();
    };

    const handleSuggestionClick = (suggestion: string) => {
        setSearchQuery(suggestion);
        router.push(`/search?q=${encodeURIComponent(suggestion)}`);
        onClose();
        setSearchQuery('');
        setSuggestions([]);
    };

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
                        <div className="max-w-3xl mx-auto">
                            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
                                <form onSubmit={handleSearch} className="relative">
                                    <div className="flex items-center gap-3 p-4 md:p-6">
                                        <Search className="w-6 h-6 md:w-7 md:h-7 text-gray-400 flex-shrink-0" />
                                        <input
                                            ref={inputRef}
                                            type="text"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Search for products..."
                                            className="flex-1 text-lg md:text-xl outline-none text-gray-800 placeholder-gray-400"
                                        />
                                        {searchQuery && (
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

                                {/* Dynamic Search Suggestions */}
                                {suggestions.length > 0 && (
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
                                                className="p-4 cursor-pointer hover:bg-gray-100 transition-colors"
                                            >
                                                {suggestion}
                                            </motion.li>
                                        ))}
                                    </motion.ul>
                                )}

                                {/* Helper Text */}
                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.2 }}
                                    className="text-center text-white/80 text-sm mt-4"
                                >
                                    Press <kbd className="px-2 py-1 bg-white/20 rounded">ESC</kbd> to close
                                </motion.p>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}