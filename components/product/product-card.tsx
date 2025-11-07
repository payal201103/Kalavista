'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShopifyProduct } from '@/types/shopify';
import { formatPrice, isProductOnSale, getProductImage } from '@/lib/shopify/products';
import { CartManager } from '@/lib/shopify/cart';
import { useCartDrawer } from '@/contexts/cart-drawer-context';
import { useGlobalCartEvents } from '@/lib/global-cart-events';

interface ProductCardProps {
  product: ShopifyProduct;
  className?: string;
}

export default function ProductCard({ product, className = '' }: ProductCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const { openDrawer } = useCartDrawer();
  const { notifyItemAdded } = useGlobalCartEvents();

  const cartManager = CartManager.getInstance();
  const primaryImage = getProductImage(product);
  const variant = product?.variants?.edges[0]?.node;
  const onSale = isProductOnSale(product);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!variant?.availableForSale) return;

    setIsLoading(true);
    try {
      await cartManager.addItem(variant.id, 1);
      // Notify global cart events system (this will auto-open the cart drawer)
      notifyItemAdded(product.id, variant.id, 1);
    } catch (error) {
      console.error('Error adding to cart:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
    // You could implement wishlist functionality here
  };

  return (
    <div className={`group relative bg-white rounded-lg border hover:shadow-lg transition-shadow duration-300 ${className}`}>
      <Link href={`/products/${product.handle}`}>
        <div className="relative aspect-square overflow-hidden rounded-t-lg">
          {primaryImage ? (
            <Image
              src={primaryImage.url}
              alt={primaryImage.altText || product.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center">
              <span className="text-gray-400">No image</span>
            </div>
          )}

          {/* Sale badge */}
          {onSale && (
            <Badge className="absolute top-2 left-2 bg-red-500 hover:bg-red-600">
              Sale
            </Badge>
          )}

          {/* Wishlist button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 h-8 w-8 bg-white/80 hover:bg-white transition-colors"
            onClick={handleWishlist}
          >
            <Heart
              className={`h-4 w-4 ${
                isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-600'
              }`}
            />
            <span className="sr-only">Add to wishlist</span>
          </Button>

          {/* Quick add to cart overlay */}
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
            <Button
              onClick={handleAddToCart}
              disabled={!variant?.availableForSale || isLoading}
              className="bg-white text-black hover:bg-gray-100"
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              {isLoading ? 'Adding...' : 'Quick Add'}
            </Button>
          </div>
        </div>

        <div className="p-4">
          <h3 className="font-medium text-sm mb-1 line-clamp-2 group-hover:text-primary transition-colors">
            {product.title}
          </h3>
          
          {product.vendor && (
            <p className="text-xs text-muted-foreground mb-2">{product.vendor}</p>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="font-semibold">
                {formatPrice(
                  product.priceRange.minVariantPrice.amount,
                  product.priceRange.minVariantPrice.currencyCode
                )}
              </span>
              {onSale && variant?.compareAtPrice && (
                <span className="text-sm text-muted-foreground line-through">
                  {formatPrice(
                    variant.compareAtPrice.amount,
                    variant.compareAtPrice.currencyCode
                  )}
                </span>
              )}
            </div>

            {!variant?.availableForSale && (
              <Badge variant="secondary" className="text-xs">
                Sold Out
              </Badge>
            )}
          </div>

          {/* Variant count indicator */}
          {product?.variants?.edges?.length > 1 && (
            <p className="text-xs text-muted-foreground mt-2">
              {product.variants.edges.length} variants available
            </p>
          )}
        </div>
      </Link>
    </div>
  );
}