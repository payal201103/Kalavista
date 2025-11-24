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
                        <Link href="/products">
                            <ShoppingBag className="mr-2 h-5 w-5" />
                            Browse Products
                        </Link>
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8 min-h-[calc(100vh-200px)]">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold mb-2">My Wishlist</h1>
                    <p className="text-gray-600">
                        {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'} in your wishlist
                    </p>
                </div>
                {wishlistItems.length > 0 && (
                    <Button
                        variant="outline"
                        onClick={() => {
                            if (confirm('Are you sure you want to clear your entire wishlist?')) {
                                clearWishlist();
                            }
                        }}
                        className="rounded-full"
                    >
                        Clear All
                    </Button>
                )}
            </div>

            {/* Wishlist Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {wishlistItems.map((item) => (
                    <Card
                        key={item.id}
                        className="overflow-hidden hover:shadow-lg transition-all border hover:border-r-4 hover:border-r-black hover:border-b-4 hover:border-b-black rounded-3xl flex flex-col"
                    >
                        <Link href={`/products/${item.handle}`} className="flex-grow flex flex-col">
                            <div className="relative aspect-square">
                                <Image
                                    src={item.image}
                                    alt={item.title}
                                    fill
                                    className="object-cover !rounded-3xl p-3"
                                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                                />

                                {/* Remove Button */}
                                <button
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        removeFromWishlist(item.id);
                                    }}
                                    className="absolute top-6 right-6 z-10 bg-white rounded-full p-2 shadow-md hover:scale-110 transition-transform hover:bg-red-50"
                                    aria-label="Remove from wishlist"
                                >
                                    <Heart className="h-5 w-5 fill-red-500 text-red-500" />
                                </button>

                                {/* Availability Badge */}
                                {item.availableForSale === false && (
                                    <div className="absolute top-6 left-6 z-10 bg-gray-800 text-white text-xs px-3 py-1 rounded-full">
                                        Out of Stock
                                    </div>
                                )}
                            </div>

                            <CardContent className="p-4 flex-grow flex flex-col">
                                <h3 className="font-normal mb-1 font-bangers text-xl text-[#323232] line-clamp-2">
                                    {item.title}
                                </h3>
                                {item.variant && (
                                    <p className="text-sm text-gray-600 mb-2">
                                        {item.variant}
                                    </p>
                                )}
                                <div className="mt-auto">
                                    <p className="text-lg font-bold">{item.price}</p>
                                </div>
                            </CardContent>
                        </Link>

                        <div className="p-4 pt-0 space-y-2">
                            {/* Add to Cart Button */}
                            {item.variantId && item.availableForSale !== false ? (
                                <AddToCartButton
                                    variantId={item.variantId}
                                    variant={{ id: item.variantId, title: item.variant }}
                                    productTitle={item.title}
                                    quantity={1}
                                    className="w-full rounded-full bg-[#323232] text-white"
                                />
                            ) : (
                                <Button
                                    disabled
                                    className="w-full rounded-full"
                                    variant="secondary"
                                >
                                    Out of Stock
                                </Button>
                            )}

                            {/* Remove Button */}
                            <Button
                                variant="ghost"
                                onClick={() => removeFromWishlist(item.id)}
                                className="w-full rounded-full text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Remove
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>

            {/* Continue Shopping Button */}
            <div className="mt-12 text-center">
                <Button asChild variant="outline" size="lg" className="rounded-full">
                    <Link href="/products">
                        Continue Shopping
                    </Link>
                </Button>
            </div>
        </div>
    );
}