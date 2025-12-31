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
      className={`overflow-hidden rounded-2xl sm:rounded-3xl border hover:border-r-2 hover:border-b-2 sm:hover:border-r-4 sm:hover:border-b-4 hover:border-r-black hover:border-b-black hover:shadow-xl transition-all flex flex-col ${className}`}
    >
      <Link href={`/products/${product.handle}`} className="flex-grow flex flex-col">
        {/* Image Section */}
        <div className="relative aspect-square">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={primaryImage.altText || product.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover !rounded-2xl sm:!rounded-3xl p-2 sm:p-3 transition-transform duration-300"
              priority={false}
            />
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center m-2 sm:m-3 rounded-2xl sm:rounded-3xl">
              <span className="text-gray-400 font-comicNeue text-xs sm:text-sm">No image</span>
            </div>
          )}

          {/* Sale Badge */}
          {onSale && isAvailable && (
            <Badge className="absolute top-3 left-3 sm:top-5 sm:left-5 bg-[#323232] text-white font-bangers text-xs sm:text-sm px-2 py-0.5 sm:px-3 sm:py-1 rounded-full z-10">
              SALE
            </Badge>
          )}

          {/* Sold Out Badge */}
          {!isAvailable && (
            <Badge className="absolute top-3 left-3 sm:top-5 sm:left-5 bg-[#323232] hover:bg-gray-900 text-white font-bangers text-xs sm:text-sm px-2 py-0.5 sm:px-3 sm:py-1 rounded-full z-10">
              SOLD OUT
            </Badge>
          )}

          {/* Wishlist Heart Button */}
          <button
            onClick={handleWishlist}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 bg-[#323232] rounded-full p-1.5 sm:p-2 shadow-md hover:scale-110 transition-transform"
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart
              className={`h-4 w-4 sm:h-5 sm:w-5 transition-colors ${isWishlisted ? 'fill-white text-white' : 'text-white'
                }`}
            />
          </button>
        </div>

        {/* Content Section */}
        <CardContent className="p-3 sm:p-4 flex-grow flex flex-col">
          <h3 className="font-normal mb-1 font-bangers text-lg sm:text-xl text-[#323232] line-clamp-2">
            {product.title}
          </h3>

          <p className="font-comicNeue text-xs sm:text-sm text-muted-foreground mb-2 line-clamp-1">
            {product.vendor || '6-inch-scale Marvel'}
          </p>

          {/* Variant count indicator */}
          {product?.variants?.edges?.length > 1 && (
            <p className="text-xs text-muted-foreground mb-2 font-comicNeue">
              {product.variants.edges.length} variants
            </p>
          )}

          {/* Price Section - pushed to bottom */}
          <div className="mt-auto">
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <span className="text-base sm:text-lg font-bold text-[#323232]">
                {formatPrice(
                  product.priceRange.minVariantPrice.amount,
                  product.priceRange.minVariantPrice.currencyCode
                )}
              </span>
              {onSale && variant?.compareAtPrice && (
                <span className="text-xs sm:text-sm text-muted-foreground line-through font-comicNeue">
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
      <div className="p-3 sm:p-4 pt-0 mt-auto">
        <Button
          onClick={handleAddToCart}
          disabled={!isAvailable || isLoading}
          className="w-full rounded-full bg-[#323232] text-white hover:bg-[#323232]/90 font-comicNeue disabled:opacity-50 disabled:cursor-not-allowed text-xs sm:text-sm py-2 sm:py-2.5"
        >
          <ShoppingCart className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5 sm:mr-2" />
          {isLoading ? 'Adding...' : !isAvailable ? 'Sold Out' : 'Add to Cart'}
        </Button>
      </div>
    </Card>
  );
}

export default memo(ProductCard, (prevProps, nextProps) => {
  return prevProps.product.id === nextProps.product.id &&
    prevProps.className === nextProps.className;
});