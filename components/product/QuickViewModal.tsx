'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getProduct } from '@/lib/shopify/products';
import { ShopifyProduct } from '@/types/shopify';
import { formatPrice, isProductOnSale } from '@/lib/shopify/products';
import AddToCartButton from '@/components/AddToCartButton';
import { useWishlist } from '@/contexts/WishlistContext';
import { Heart } from 'lucide-react';
import { toast } from 'sonner';

interface QuickViewModalProps {
  productId: string;
  productHandle: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function QuickViewModal({
  productId,
  productHandle,
  isOpen,
  onClose,
}: QuickViewModalProps) {
  const [product, setProduct] = useState<ShopifyProduct | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  useEffect(() => {
    if (isOpen && productHandle) {
      setLoading(true);
      getProduct(productHandle)
        .then((data) => {
          setProduct(data);
          setSelectedImageIndex(0);
        })
        .catch((error) => {
          console.error('Error fetching product:', error);
          toast.error('Failed to load product details');
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [isOpen, productHandle]);

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isWishlisted = product ? isInWishlist(product.id) : false;
  const onSale = product ? isProductOnSale(product) : false;
  const firstVariant = product?.variants?.edges?.[0]?.node;
  const isAvailable = firstVariant?.availableForSale && (firstVariant?.quantityAvailable ?? 0) > 0;
  const price = product?.priceRange?.minVariantPrice;
  const compareAtPrice = product?.compareAtPriceRange?.minVariantPrice;

  const handleWishlist = () => {
    if (!product) return;
    try {
      if (isWishlisted) {
        removeFromWishlist(product.id);
        toast.success('Removed from wishlist');
      } else {
        addToWishlist(product);
        toast.success('Added to wishlist');
      }
    } catch (error) {
      toast.error('Failed to update wishlist');
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[9999] p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-sm w-full max-h-[90vh] overflow-y-auto relative animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 z-10 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition-colors"
          aria-label="Close modal"
        >
          <X className="h-5 w-5 text-gray-600" />
        </button>

        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#323232] mx-auto mb-4"></div>
            <p className="text-gray-600">Loading product...</p>
          </div>
        ) : product ? (
          <div className=" gap-6 p-6">
            {/* Image Section */}
            <div className="space-y-4">
              <div className="relative aspect-square overflow-hidden rounded-xl border">
                {product.images?.edges?.[selectedImageIndex] ? (
                  <Image
                    src={product.images.edges[selectedImageIndex].node.url}
                    alt={product.images.edges[selectedImageIndex].node.altText || product.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-400">No image available</span>
                  </div>
                )}

                {onSale && isAvailable && (
                  <Badge className="absolute top-4 left-4 bg-[#323232] text-white font-bangers text-sm px-3 py-1 rounded-full">
                    SALE
                  </Badge>
                )}

                {/* Sold Out Badge */}
                {!isAvailable && (
                  <Badge className="absolute top-4 left-4 bg-gray-800 text-white font-bangers text-sm px-3 py-1 rounded-full">
                    SOLD OUT
                  </Badge>
                )}

                {/* Wishlist Button */}
                <button
                  onClick={handleWishlist}
                  className="absolute top-4 right-4 bg-white rounded-full p-2 shadow-md hover:scale-110 transition-transform"
                  aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
                >
                  <Heart
                    className={`h-5 w-5 transition-colors ${
                      isWishlisted ? 'fill-red-500 text-red-500' : 'text-gray-600'
                    }`}
                  />
                </button>
              </div>

              {/* Thumbnail Images */}
              {product.images?.edges && product.images.edges.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {product.images.edges.slice(0, 4).map(({ node: image }, index) => (
                    <button
                      title={`View image ${index + 1}`}
                      key={image.id}
                      onClick={() => setSelectedImageIndex(index)}
                      className={`relative aspect-square overflow-hidden rounded-md border-2 transition-colors ${
                        selectedImageIndex === index
                          ? 'border-[#323232]'
                          : 'border-transparent hover:border-gray-300'
                      }`}
                    >
                      <Image
                        src={image.url}
                        alt={image.altText || `${product.title} ${index + 1}`}
                        fill
                        sizes="150px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info Section */}
            <div className="flex flex-col justify-between space-y-4">
              <div>
                <h2 className="text-2xl md:text-3xl font-bangers pt-3 font-bold text-gray-900">
                  {product.title}
                </h2>

                {/* Price */}
                <div className="flex items-center font-comicNeue gap-3">
                  {price && (
                    <span className="text-2xl font-bold text-[#323232]">
                      {formatPrice(price.amount, price.currencyCode)}
                    </span>
                  )}
                  {onSale && compareAtPrice && (
                    <span className="text-lg text-gray-500 font-comicNeue line-through">
                      {formatPrice(compareAtPrice.amount, compareAtPrice.currencyCode)}
                    </span>
                  )}
                </div>

                {/* Description */}
                {product.description && (
                  <div
                    className="text-gray-600 mb-4 font-comicNeue line-clamp-4"
                    dangerouslySetInnerHTML={{
                      __html: product.description.substring(0, 200) + '...',
                    }}
                  />
                )}

                {/* Stock Status */}
                {!isAvailable && (
                  <p className="text-red-600 font-medium mb-4">This product is currently out of stock</p>
                )}
              </div>

              {/* Actions */}
              <div className="space-y-3 pt-4 border-t">
                {firstVariant && (
                  <AddToCartButton
                    variantId={firstVariant.id}
                    variant={firstVariant}
                    productId={product.id}
                    productTitle={product.title}
                    disabled={!isAvailable}
                    className="w-full rounded-full"
                  />
                )}

                <Link href={`/products/${product.handle}`} className="block">
                  <Button variant="outline" className="w-full rounded-full" onClick={onClose}>
                    View Full Details
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-12 text-center">
            <p className="text-gray-600">Product not found</p>
          </div>
        )}
      </div>
    </div>
  );
}

