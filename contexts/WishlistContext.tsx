"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { ShopifyProduct } from "@/types/shopify";

interface WishlistItem {
    id: string;
    title: string;
    handle: string;
    price: string;
    image: string;
    variantId?: string; 
    variant?: string;
    availableForSale?: boolean;
    product?: ShopifyProduct;
}

interface WishlistContextType {
    wishlistItems: WishlistItem[];
    addToWishlist: (item: WishlistItem | ShopifyProduct) => void;
    removeFromWishlist: (id: string) => void;
    isInWishlist: (id: string) => boolean;
    clearWishlist: () => void;
}


const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: React.ReactNode }) {
    const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        try {
            const savedWishlist = localStorage.getItem("wishlist");
            if (savedWishlist) {
                try {
                    setWishlistItems(JSON.parse(savedWishlist));
                } catch (error) {
                    console.error("Error parsing wishlist:", error);
                }
            }
        } catch (error) {
            console.warn("localStorage not available, wishlist will not persist:", error);
        }
        setIsLoaded(true);
    }, []);

    useEffect(() => {
        if (isLoaded) {
            try {
                localStorage.setItem("wishlist", JSON.stringify(wishlistItems));
            } catch (error) {
                console.warn("Failed to save wishlist to localStorage:", error);
            }
        }
    }, [wishlistItems, isLoaded]);

    const addToWishlist = (item: WishlistItem | ShopifyProduct) => {
        setWishlistItems((prev) => {
            const itemId = item.id;
            if (prev.some((i) => i.id === itemId)) {
                return prev;
            }

            if ('variants' in item && 'images' in item) {
                const product = item as ShopifyProduct;
                const firstVariant = product.variants?.edges?.[0]?.node;
                const firstImage = product.images?.edges?.[0]?.node?.url || "/placeholder.png";
                const price = product.priceRange?.minVariantPrice?.amount
                    ? `${product.priceRange.minVariantPrice.currencyCode} ${parseFloat(product.priceRange.minVariantPrice.amount).toLocaleString("en-IN")}`
                    : "Price not available";

                const wishlistItem: WishlistItem = {
                    id: product.id,
                    title: product.title,
                    handle: product.handle,
                    price: price,
                    image: firstImage,
                    variantId: firstVariant?.id,
                    variant: firstVariant?.title,
                    availableForSale: firstVariant?.availableForSale ?? false,
                    product: product, 
                };
                return [...prev, wishlistItem];
            }

            return [...prev, item as WishlistItem];
        });
    };

    const removeFromWishlist = (id: string) => {
        setWishlistItems((prev) => prev.filter((item) => item.id !== id));
    };

    const isInWishlist = (id: string) => {
        return wishlistItems.some((item) => item.id === id);
    };

    const clearWishlist = () => {
        setWishlistItems([]);
    };

    return (
        <WishlistContext.Provider
            value={{
                wishlistItems,
                addToWishlist,
                removeFromWishlist,
                isInWishlist,
                clearWishlist,
            }}
        >
            {children}
        </WishlistContext.Provider>
    );
}

export function useWishlist() {
    const context = useContext(WishlistContext);
    if (context === undefined) {
        throw new Error("useWishlist must be used within a WishlistProvider");
    }
    return context;
}