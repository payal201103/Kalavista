'use client';

import { useState, useMemo } from 'react';
import Image from 'next/image';
import { Minus, Plus, Heart, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { ShopifyProduct, ShopifyVariant } from '@/types/shopify';
import { formatPrice, isProductOnSale, getVariantByOptions } from '@/lib/shopify/products';
import BuyNowButton from '../BuyNowButton';
import AddToCartButton from '../AddToCartButton';

interface ProductDetailsProps {
  product: ShopifyProduct;
}

export default function ProductDetails({ product }: ProductDetailsProps) {
  const [selectedVariant, setSelectedVariant] = useState<ShopifyVariant>(
    product.variants.edges[0]?.node
  );
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    product.variants.edges[0]?.node.selectedOptions.forEach(option => {
      initial[option.name] = option.value;
    });
    return initial;
  });
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const onSale = isProductOnSale(product);
  const quantityAvailable = selectedVariant?.quantityAvailable ?? 0;
  const lowStockThreshold = 10;
  const isSoldOut =
    !selectedVariant?.availableForSale || quantityAvailable <= 0;
  const isLowStock =
    !isSoldOut &&
    quantityAvailable > 0 &&
    quantityAvailable <= lowStockThreshold;
  const maxPurchasableQuantity = isSoldOut
    ? 0
    : quantityAvailable || 99;

  const handleOptionChange = (optionName: string, optionValue: string) => {
    const newSelectedOptions = { ...selectedOptions, [optionName]: optionValue };
    setSelectedOptions(newSelectedOptions);

    const variant = getVariantByOptions(product, newSelectedOptions);
    if (variant) {
      setSelectedVariant(variant);
      // Update selected image if variant has its own image
      if (variant.image) {
        const imageIndex = product.images.edges.findIndex(
          ({ node }) => node.id === variant.image?.id
        );
        if (imageIndex !== -1) {
          setSelectedImageIndex(imageIndex);
        }
      }
    }
  };

  const handleQuantityChange = (change: number) => {
    if (isSoldOut) return;
    const newQuantity = quantity + change;
    if (
      newQuantity >= 1 &&
      (maxPurchasableQuantity === 0 || newQuantity <= maxPurchasableQuantity)
    ) {
      setQuantity(newQuantity);
    }
  };

  const handleWishlist = () => {
    setIsWishlisted(!isWishlisted);
    toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: product.description,
          url: window.location.href,
        });
      } catch (error) {
        // User cancelled or sharing failed
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard');
    }
  };

  // Extract unique option names and values - memoized for performance
  const productOptions = useMemo(() => {
    return product.variants.edges.reduce((acc, { node: variant }) => {
      variant.selectedOptions.forEach(option => {
        if (!acc[option.name]) {
          acc[option.name] = new Set();
        }
        acc[option.name].add(option.value);
      });
      return acc;
    }, {} as Record<string, Set<string>>);
  }, [product.variants.edges]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Product Images */}
      <div className="space-y-4">
        {/* Main Image */}
        <div className="relative aspect-square overflow-hidden rounded-lg border">
          {product.images.edges[selectedImageIndex] ? (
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

          {onSale && (
            <Badge className="absolute top-4 left-4 bg-red-500 hover:bg-red-600">
              Sale
            </Badge>
          )}
        </div>

        {/* Thumbnail Images */}
        {product.images.edges.length > 1 && (
          <div className="grid grid-cols-4 gap-2">
            {product.images.edges.map(({ node: image }, index) => (
              <button
                key={image.id}
                onClick={() => setSelectedImageIndex(index)}
                aria-label={`View product image ${index + 1}`}
                className={`relative aspect-square overflow-hidden rounded-md border-2 transition-colors ${selectedImageIndex === index
                  ? 'border-primary'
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

      {/* Product Info */}
      <div className="space-y-6">
        <div>
          <h1 className="text-5xl font-normal font-bangers text-[#323232] mb-2">{product.title}</h1>
          {product.vendor && (
            <p className="text-muted-foreground mb-4">by {product.vendor}</p>
          )}

          <div className="flex items-center space-x-4 mb-4">
            <span className="text-2xl text-[#626262] font-bold">
              {formatPrice(
                selectedVariant?.price.amount || product.priceRange.minVariantPrice.amount,
                selectedVariant?.price.currencyCode || product.priceRange.minVariantPrice.currencyCode
              )}
            </span>
            {onSale && selectedVariant?.compareAtPrice && (
              <span className="text-lg text-[#6262624D]/50 line-through">
                {formatPrice(
                  selectedVariant.compareAtPrice.amount,
                  selectedVariant.compareAtPrice.currencyCode
                )}
              </span>
            )}
          </div>

          {isSoldOut ? (
            <Badge variant="outline" className="text-red-600 border-red-600">
              Sold Out
            </Badge>
          ) : (
            <Badge variant="outline" className="text-green-600 border-green-600">
              In Stock
              {isLowStock && (
                <span className="ml-1">({quantityAvailable} left)</span>
              )}
            </Badge>
          )}
        </div>

        {/* Product Options */}
        {/* {Object.entries(productOptions).map(([optionName, optionValues]) => (
          <div key={optionName} className="space-y-2">
            <label className="text-sm font-medium">{optionName}</label>
            <div className="flex flex-wrap gap-2">
              {Array.from(optionValues).map((value) => {
                const isSelected = selectedOptions[optionName] === value;
                const variant = getVariantByOptions(product, { ...selectedOptions, [optionName]: value });
                const isAvailable = variant?.availableForSale || false;

                return (
                  <Button
                    key={value}
                    variant={isSelected ? "default" : "outline"}
                    size="sm"
                    disabled={!isAvailable}
                    onClick={() => handleOptionChange(optionName, value)}
                    className={`${!isAvailable ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {value}
                  </Button>
                );
              })}
            </div>
          </div>
        ))} */}

        {/* Quantity Selector */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Quantity:</label>

          <div className="flex items-center justify-between h-12 w-full">
            {/* Quantity Box */}
            <div className="flex items-center bg-[#323232] text-white rounded-full px-4 h-12 gap-3">
              {/* Minus Button */}
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full hover:bg-white/20 text-white h-10 w-10"
                onClick={() => handleQuantityChange(-1)}
                disabled={isSoldOut || quantity <= 1}
              >
                <Minus className="h-5 w-5" />
              </Button>

              {/* Quantity Number */}
              <span className="w-10 text-center font-semibold text-lg">
                {quantity}
              </span>

              {/* Plus Button */}
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full hover:bg-white/20 text-white h-10 w-10"
                onClick={() => handleQuantityChange(1)}
                disabled={
                  isSoldOut ||
                  (maxPurchasableQuantity !== 0 &&
                    quantity >= maxPurchasableQuantity)
                }
              >
                <Plus className="h-5 w-5" />
              </Button>
            </div>

            {/* Wishlist + Share Buttons */}
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="icon"
                onClick={handleWishlist}
                className="rounded-full h-12 w-12"
              >
                <Heart
                  className={`h-5 w-5 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`}
                />
              </Button>

              <Button
                variant="outline"
                size="icon"
                onClick={handleShare}
                className="rounded-full h-12 w-12"
              >
                <Share2 className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        <div className="flex gap-3 w-full">
          <div className='flex-1'>
            <AddToCartButton
              variantId={selectedVariant.id}
              variant={selectedVariant}
              productId={product.id}
              productTitle={product.title}
              quantity={quantity}
              className="w-full rounded-full bg-[#323232] text-white"
              disabled={isSoldOut}
            />
          </div>
          <div className='flex-1'>
            <BuyNowButton
              variantId={selectedVariant?.id || null}
              productId={product.id}
              quantity={quantity}
              isCustomTailored={false}
              disabled={isSoldOut}
            />
          </div>
        </div>

        <section>
          <div className="prose prose-sm max-w-none">
            {product.description ? (
              <div dangerouslySetInnerHTML={{ __html: product.description }} />
            ) : (
              <p>No description available.</p>
            )}
          </div>
        </section>

        <section>
          <div className="space-y-2">
            <div className="flex ">
              <span className="font-medium">Product Type:</span>
              <span>{product.productType || 'N/A'}</span>
            </div>
            <div className="flex">
              <span className="font-medium">Vendor:</span>
              <span>{product.vendor || 'N/A'}</span>
            </div>
            {product.tags.length > 0 && (
              <div className="flex ">
                <span className="font-medium">Tags:</span>
                <span> {product.tags.join(', ')}</span>
              </div>
            )}
          </div>
        </section>

        <section>
          <div className="space-y-3">
            <p className="text-sm">
              <strong>Free Standard Shipping</strong> on orders over $50.
            </p>
            <p className="text-sm">
              <strong>Express Shipping</strong> available for $9.99.
            </p>
            <p className="text-sm">
              Orders placed before 2 PM EST ship the same day (Monday-Friday).
            </p>
            <p className="text-sm">
              <strong>International Shipping</strong> available to select countries.
            </p>
          </div>
        </section>

        {/* Product Tabs */}
        {/* <Tabs defaultValue="description" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="shipping">Shipping</TabsTrigger>
          </TabsList>
          <TabsContent value="description" className="mt-4">
            <div className="prose prose-sm max-w-none">
              {product.description ? (
                <div dangerouslySetInnerHTML={{ __html: product.description }} />
              ) : (
                <p>No description available.</p>
              )}
            </div>
          </TabsContent>
          <TabsContent value="details" className="mt-4">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="font-medium">Product Type:</span>
                <span>{product.productType || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Vendor:</span>
                <span>{product.vendor || 'N/A'}</span>
              </div>
              {product.tags.length > 0 && (
                <div className="flex justify-between">
                  <span className="font-medium">Tags:</span>
                  <span>{product.tags.join(', ')}</span>
                </div>
              )}
            </div>
          </TabsContent>
          <TabsContent value="shipping" className="mt-4">
            <div className="space-y-3">
              <p className="text-sm">
                <strong>Free Standard Shipping</strong> on orders over $50.
              </p>
              <p className="text-sm">
                <strong>Express Shipping</strong> available for $9.99.
              </p>
              <p className="text-sm">
                Orders placed before 2 PM EST ship the same day (Monday-Friday).
              </p>
              <p className="text-sm">
                <strong>International Shipping</strong> available to select countries.
              </p>
            </div>
          </TabsContent>
        </Tabs> */}
      </div>
    </div>
  );
}