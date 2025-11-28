'use client';

import { useWishlist } from '@/contexts/WishlistContext';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import AddToCartButton from '@/components/AddToCartButton';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';

export default function WishlistPage() {
    const { wishlistItems, removeFromWishlist, clearWishlist } = useWishlist();

    if (wishlistItems.length === 0) {
        return (
            <div className="container mx-auto px-4 py-16 min-h-[calc(100vh-200px)]">
                <div className="max-w-2xl mx-auto text-center">
                    <div className="mb-8">
                        <Heart className="h-24 w-24 mx-auto text-gray-300 mb-4" />
                        <h1 className="text-3xl font-bold mb-4">Your Wishlist is Empty</h1>
                        <p className="text-gray-600 mb-8">
                            Start adding items you love to your wishlist and shop them later!
                        </p>
                    </div>
                    <Button asChild size="lg" className="rounded-full bg-[#323232] text-white">
                        <Link href="/shop">
                            <ShoppingBag className="mr-2 h-5 w-5" />
                            Browse Products
                        </Link>
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="px-4 py-8 min-h-[calc(100vh-200px)]">
            {/* Header */}
            <div className="flex justify-center lg:mx-20 border-b items-center mb-8">
                <div className='flex items-center justify-center py-10'>
                    <h1 className="text-[#B50141]  font-barlow text-4xl lg:text-5xl font-semibold">Wishlist</h1>
                </div>
            </div>

            {/* Wishlist Table Header */}
            <div className="max-w-6xl mx-auto mb-6">
                <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-gray-100 text-sm font-medium text-gray-700">
                    <div className="col-span-6">Product</div>
                    <div className="col-span-3 text-center">Quantity</div>
                    <div className="col-span-3 text-right">Total</div>
                </div>
            </div>

            {/* Wishlist Items */}
            <div className="max-w-6xl mx-auto space-y-4">
                {wishlistItems.map((item) => (
                    <div
                        key={item.id}
                        className="grid grid-cols-12 gap-4 items-center border-b pb-4"
                    >
                        {/* Product Column */}
                        <div className="col-span-6">
                            <div className="flex items-center gap-4">
                                <Link href={`/products/${item.handle}`} className="relative w-20 h-20 flex-shrink-0">
                                    <Image
                                        src={item.image}
                                        alt={item.title}
                                        fill
                                        className="object-cover rounded-lg"
                                        sizes="80px"
                                    />
                                    {item.availableForSale === false && (
                                        <div className="absolute inset-0 bg-black bg-opacity-50 rounded-lg flex items-center justify-center">
                                            <span className="text-white text-xs">Out of Stock</span>
                                        </div>
                                    )}
                                </Link>
                                <div className="flex-1">
                                    <Link href={`/products/${item.handle}`}>
                                        <h3 className="font-bangers text-lg text-[#323232] line-clamp-2 hover:underline">
                                            {item.title}
                                        </h3>
                                    </Link>
                                    {item.variant && (
                                        <p className="text-sm text-gray-600">
                                            {item.variant}
                                        </p>
                                    )}
                                    <button
                                        onClick={() => removeFromWishlist(item.id)}
                                        className="text-sm text-red-600 hover:text-red-700 hover:underline mt-1 flex items-center gap-1"
                                    >
                                        <Trash2 className="h-3 w-3" />
                                        Remove
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Quantity Column */}
                        <div className="col-span-3 flex justify-center">
                            {item.variantId && item.availableForSale !== false ? (
                                <AddToCartButton
                                    variantId={item.variantId}
                                    variant={{ id: item.variantId, title: item.variant }}
                                    productTitle={item.title}
                                    quantity={1}
                                    className="rounded-full bg-[#323232] text-white px-6"
                                />
                            ) : (
                                <Button
                                    disabled
                                    className="rounded-full"
                                    variant="secondary"
                                >
                                    Out of Stock
                                </Button>
                            )}
                        </div>

                        {/* Total Column */}
                        <div className="col-span-3 text-right">
                            <p className="text-lg font-bold">{item.price}</p>
                            <p className="text-xs text-gray-500">Tax included. Shipping calculated at checkout.</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Action Buttons */}
            <div className="max-w-6xl mx-auto mt-8 flex justify-between items-center">
                <Button asChild variant="outline" size="lg" className="rounded-full">
                    <Link href="/shop">
                        Continue Shopping
                    </Link>
                </Button>

                {wishlistItems.length > 0 && (
                    <Button
                        variant="outline"
                        onClick={() => {
                            if (confirm('Are you sure you want to clear your entire wishlist?')) {
                                clearWishlist();
                            }
                        }}
                        className="rounded-full text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Clear All
                    </Button>
                )}
            </div>
        </div>
    );
}