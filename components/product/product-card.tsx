'use client';

import { useState, useMemo, memo, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ShopifyProduct } from '@/types/shopify';
import { formatPrice, isProductOnSale, getProductImage } from '@/lib/shopify/products';
import { useCart } from '@/contexts/CartProvider';
import { useCartNotification } from '@/contexts/CartNotificationContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { toast } from 'sonner';

interface ProductCardProps {
  product: ShopifyProduct;
  className?: string;
}

function ProductCard({ product, className = '' }: ProductCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { addItem } = useCart();
  const { showNotification } = useCartNotification();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  // Memoize expensive calculations
  const primaryImage = useMemo(() => getProductImage(product), [product]);
  const variantEdges = product?.variants?.edges || [];
  
  const { firstAvailableVariant, fallbackVariant, variant, isAvailable, onSale } = useMemo(() => {
    const firstAvailable = variantEdges.find(({ node }) => {
      if (!node.availableForSale) return false;
      if (typeof node.quantityAvailable === 'number') {
        return node.quantityAvailable > 0;
      }
      return true;
    })?.node;
    const fallback = variantEdges[0]?.node;
    return {
      firstAvailableVariant: firstAvailable,
      fallbackVariant: fallback,
      variant: firstAvailable || fallback,
      isAvailable: Boolean(firstAvailable),
      onSale: isProductOnSale(product),
    };
  }, [variantEdges, product]);

  const isWishlisted = isInWishlist(product.id);

  const handleAddToCart = useCallback(async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAvailable || !firstAvailableVariant) {
      toast.error('This product is currently unavailable');
      return;
    }

    setIsLoading(true);
    try {
      await addItem(firstAvailableVariant.id, 1);
      showNotification(product.title);
      toast.success('Added to cart!', {
        description: `${product.title} has been added to your cart.`,
      });
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error adding to cart:', error);
      }
      toast.error('Failed to add to cart', {
        description: 'Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  }, [isAvailable, firstAvailableVariant, addItem, showNotification, product.title]);

  const handleWishlist = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      if (isWishlisted) {
        removeFromWishlist(product.id);
        toast.success('Removed from wishlist');
      } else {
        addToWishlist(product);
        toast.success('Added to wishlist');
      }
    } catch (error) {
      if (process.env.NODE_ENV === 'development') {
        console.error('Error updating wishlist:', error);
      }
      toast.error('Failed to update wishlist');
    }
  }, [isWishlisted, removeFromWishlist, addToWishlist, product]);

  return (
    <Card
      className={`overflow-hidden rounded-3xl border hover:border-r-4 hover:border-r-black hover:border-b-4 hover:border-b-black hover:shadow-xl transition-all flex flex-col ${className}`}
    >
      <Link href={`/products/${product.handle}`} className="flex-grow flex flex-col">
        {/* Image Section */}
        <div className="relative aspect-square">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={primaryImage.altText || product.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover !rounded-3xl p-3 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center m-3 rounded-3xl">
              <span className="text-gray-400 font-comicNeue">No image</span>
            </div>
          )}

          {/* Sale Badge */}
          {onSale && isAvailable && (
            <Badge className="absolute top-5 left-5 bg-red-500 hover:bg-red-600 text-white font-bangers text-sm px-3 py-1 rounded-full z-10">
              SALE
            </Badge>
          )}

          {/* Sold Out Badge */}
          {!isAvailable && (
            <Badge className="absolute top-5 left-5 bg-gray-800 hover:bg-gray-900 text-white font-bangers text-sm px-3 py-1 rounded-full z-10">
              SOLD OUT
            </Badge>
          )}

          {/* Wishlist Heart Button */}
          <button
            onClick={handleWishlist}
            className="absolute top-6 right-6 z-10 bg-white rounded-full p-2 shadow-md hover:scale-110 transition-transform"
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart
              className={`h-5 w-5 transition-colors ${isWishlisted ? 'fill-[#323232] text-[#323232]' : 'text-gray-600'
                }`}
            />
          </button>
        </div>

        {/* Content Section */}
        <CardContent className="p-4 flex-grow flex flex-col">
          <h3 className="font-normal mb-1 font-bangers text-xl text-[#323232] line-clamp-2">
            {product.title}
          </h3>

          <p className="font-comicNeue text-sm text-muted-foreground mb-2">
            {product.vendor || '6-inch-scale Marvel'}
          </p>

          {/* Variant count indicator */}
          {product?.variants?.edges?.length > 1 && (
            <p className="text-xs text-muted-foreground mb-2 font-comicNeue">
              {product.variants.edges.length} variants available
            </p>
          )}

          {/* Price Section - pushed to bottom */}
          <div className="mt-auto">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-[#323232]">
                {formatPrice(
                  product.priceRange.minVariantPrice.amount,
                  product.priceRange.minVariantPrice.currencyCode
                )}
              </span>
              {onSale && variant?.compareAtPrice && (
                <span className="text-sm text-muted-foreground line-through font-comicNeue">
                  {formatPrice(
                    variant.compareAtPrice.amount,
                    variant.compareAtPrice.currencyCode
                  )}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Link>

      {/* Add to Cart Button Section */}
      <div className="p-4 pt-0 mt-auto">
        <Button
          onClick={handleAddToCart}
          disabled={!isAvailable || isLoading}
          className="w-full rounded-full bg-[#323232] text-white hover:bg-[#323232]/90 font-comicNeue disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          {isLoading ? 'Adding...' : !isAvailable ? 'Sold Out' : 'Add to Cart'}
        </Button>
      </div>
    </Card>
  );
}

// Memoize ProductCard to prevent unnecessary re-renders
export default memo(ProductCard, (prevProps, nextProps) => {
  // Only re-render if product ID or className changes
  return prevProps.product.id === nextProps.product.id && 
         prevProps.className === nextProps.className;
});