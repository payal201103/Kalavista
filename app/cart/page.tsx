'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, X, ShoppingBag, ArrowRight, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { CartSkeleton } from '@/components/ui/loading-skeleton';
import { useCart } from '@/contexts/CartProvider';
import { formatPrice } from '@/lib/shopify/products';

export default function CartPage() {
  const { cart, cartItems, isLoading, removeItem, updateQuantity } = useCart();
  const [updatingItems, setUpdatingItems] = useState<Set<string>>(new Set());
  const [giftWrapping, setGiftWrapping] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');

  const handleUpdateQuantity = async (lineId: string, quantity: number) => {
    if (quantity < 1) {
      handleRemoveItem(lineId);
      return;
    }

    setUpdatingItems(prev => new Set(prev).add(lineId));
    try {
      await updateQuantity(lineId, quantity);
      toast.success('Cart updated');
    } catch (error) {
      toast.error('Failed to update cart');
      console.error('Error updating cart:', error);
    } finally {
      setUpdatingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(lineId);
        return newSet;
      });
    }
  };

  const handleRemoveItem = async (lineId: string) => {
    setUpdatingItems(prev => new Set(prev).add(lineId));
    try {
      await removeItem(lineId);
      toast.success('Item removed from cart');
    } catch (error) {
      toast.error('Failed to remove item');
      console.error('Error removing item:', error);
    } finally {
      setUpdatingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(lineId);
        return newSet;
      });
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <CartSkeleton />
      </div>
    );
  }

  if (!cart || cartItems.length === 0) {
    return (
      <div className="container mx-auto px-3 sm:px-4 py-8 sm:py-16 text-center">
        <div className="max-w-md mx-auto">
          <ShoppingBag className="h-16 w-16 sm:h-24 sm:w-24 mx-auto mb-4 sm:mb-6 text-muted-foreground" />
          <h1 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Your cart is empty</h1>
          <p className="text-sm sm:text-base text-muted-foreground mb-6 sm:mb-8">
            Discover amazing products and add them to your cart to get started.
          </p>
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link href="/shop">
              Continue Shopping
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const cartSubtotal = cart ? parseFloat(cart.estimatedCost.subtotalAmount.amount) : 0;
  const cartTotal = cart ? parseFloat(cart.estimatedCost.totalAmount.amount) : 0;
  const cartTax = cart?.estimatedCost.totalTaxAmount 
    ? parseFloat(cart.estimatedCost.totalTaxAmount.amount) 
    : 0;
  const currencyCode = cart?.estimatedCost.totalAmount.currencyCode || 'USD';
  const giftWrappingCost = giftWrapping ? 120 : 0;

  return (
    <div className="px-3 sm:px-4 py-6 sm:py-8 min-h-[calc(100vh-200px)]">
      {/* Header */}
      <div className="flex justify-center border-b items-center mb-6 sm:mb-8">
        <div className='flex items-center justify-center py-6 sm:py-10'>
          <h1 className="text-[#B50141] font-barlow text-3xl sm:text-4xl lg:text-5xl font-semibold">Cart</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 max-w-7xl mx-auto">
        {/* Left Side - Cart Items */}
        <div className="lg:col-span-2">
          {/* Cart Table Header - Desktop Only */}
          <div className="mb-3 hidden md:block">
            <div className="grid grid-cols-12 gap-4 px-4 py-3 text-base lg:text-lg font-medium text-gray-700 rounded-t-lg">
              <div className="col-span-6">Product</div>
              <div className="col-span-3 text-center">Quantity</div>
              <div className="col-span-3 text-right">Total</div>
            </div>
          </div>

          {/* Cart Items */}
          <div className="space-y-3 sm:space-y-4">
            {cartItems.map((item) => {
              const isUpdating = updatingItems.has(item.id);
              const lineTotal = parseFloat(item.price.amount) * item.quantity;
              
              return (
                <div
                  key={item.id}
                  className="border rounded-lg md:rounded-none md:border-0 md:border-b p-3 sm:p-4 md:p-0 md:pb-4"
                >
                  {/* Mobile Layout */}
                  <div className="md:hidden">
                    <div className="flex gap-3 mb-3">
                      <Link
                        href={item.productHandle ? `/products/${item.productHandle}` : '#'}
                        className="relative w-20 h-20 sm:w-24 sm:h-24 flex-shrink-0"
                      >
                        {item.image ? (
                          <Image
                            src={item.image.url}
                            alt={item.image.altText || item.title}
                            fill
                            className="object-cover rounded-lg"
                            sizes="(max-width: 640px) 80px, 96px"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center rounded-lg">
                            <span className="text-xs text-gray-400">No image</span>
                          </div>
                        )}
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link
                          href={item.productHandle ? `/products/${item.productHandle}` : '#'}
                          className="font-bangers text-base sm:text-lg text-[#323232] line-clamp-2 hover:underline mb-1"
                        >
                          {item.title}
                        </Link>
                        {item.selectedOptions.length > 0 && (
                          <p className="text-xs sm:text-sm text-gray-600 mb-2">
                            {item.selectedOptions.map((option, index) => (
                              <span key={option.name}>
                                {option.value}
                                {index < item.selectedOptions.length - 1 && ', '}
                              </span>
                            ))}
                          </p>
                        )}
                        <p className="text-base sm:text-lg font-bold text-[#323232] mb-2">
                          {formatPrice(lineTotal.toString(), item.price.currencyCode)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 bg-gray-800 rounded-full px-3 py-1.5">
                        <button
                          onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                          disabled={isUpdating || item.quantity <= 1}
                          className="text-white hover:text-gray-300 disabled:opacity-50 text-lg"
                        >
                          −
                        </button>
                        <span className="text-white px-2 min-w-[2ch] text-center text-sm">
                          {item.quantity.toString().padStart(2, '0')}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                          disabled={isUpdating}
                          className="text-white hover:text-gray-300 disabled:opacity-50 text-lg"
                        >
                          +
                        </button>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRemoveItem(item.id)}
                        disabled={isUpdating}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Desktop Layout */}
                  <div className="hidden md:grid md:grid-cols-12 gap-4 items-center">
                    {/* Product Column */}
                    <div className="col-span-6">
                      <div className="flex items-center gap-4">
                        <Link
                          href={item.productHandle ? `/products/${item.productHandle}` : '#'}
                          className="relative w-20 h-20 flex-shrink-0"
                        >
                          {item.image ? (
                            <Image
                              src={item.image.url}
                              alt={item.image.altText || item.title}
                              fill
                              className="object-cover rounded-lg"
                              sizes="80px"
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-200 flex items-center justify-center rounded-lg">
                              <span className="text-xs text-gray-400">No image</span>
                            </div>
                          )}
                        </Link>
                        <div className="flex-1 min-w-0">
                          <Link
                            href={item.productHandle ? `/products/${item.productHandle}` : '#'}
                            className="font-bangers text-lg text-[#323232] line-clamp-2 hover:underline"
                          >
                            {item.title}
                          </Link>
                          {item.selectedOptions.length > 0 && (
                            <p className="text-sm text-gray-600">
                              {item.selectedOptions.map((option, index) => (
                                <span key={option.name}>
                                  {option.value}
                                  {index < item.selectedOptions.length - 1 && ', '}
                                </span>
                              ))}
                            </p>
                          )}
                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            disabled={isUpdating}
                            className="text-sm text-red-600 hover:text-red-700 hover:underline mt-1 flex items-center gap-1 disabled:opacity-50"
                          >
                            <Trash2 className="h-3 w-3" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Quantity Column */}
                    <div className="col-span-3 flex justify-center">
                      <div className="flex items-center gap-2 bg-gray-800 rounded-full px-3 py-1">
                        <button
                          onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                          disabled={isUpdating || item.quantity <= 1}
                          className="text-white hover:text-gray-300 disabled:opacity-50"
                        >
                          −
                        </button>
                        <span className="text-white px-2 min-w-[2ch] text-center">
                          {item.quantity.toString().padStart(2, '0')}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                          disabled={isUpdating}
                          className="text-white hover:text-gray-300 disabled:opacity-50"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Total Column */}
                    <div className="col-span-3 text-right">
                      <p className="text-lg font-bold">
                        {formatPrice(lineTotal.toString(), item.price.currencyCode)}
                      </p>
                      <p className="text-xs text-gray-500">Tax included.</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Gift Wrapping & Message */}
          <div className="mt-6 sm:mt-8 space-y-3 sm:space-y-4">
            <div className="flex items-start gap-3 p-3 sm:p-4 bg-gray-50 rounded-lg">
              <input
                type="checkbox"
                id="gift-wrapping"
                checked={giftWrapping}
                onChange={(e) => setGiftWrapping(e.target.checked)}
                className="mt-1 flex-shrink-0"
              />
              <label htmlFor="gift-wrapping" className="text-xs sm:text-sm text-gray-700 flex-1">
                <span className="font-medium">Gift Wrapping For Rs. 120.00,</span> please gift wrap all the products in this order.
              </label>
            </div>

            <div className="p-3 sm:p-4 bg-gray-50 rounded-lg">
              <input
                type="text"
                placeholder="Gift message"
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                className="w-full px-3 sm:px-4 py-2 bg-white border border-gray-300 rounded-md text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
              />
            </div>
          </div>
        </div>

        {/* Right Side - Order Summary */}
        <div className="lg:col-span-1">
          <Card className="lg:sticky lg:top-4">
            <CardContent className="p-4 sm:p-6">
              <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">Order Summary</h2>
              
              <div className="space-y-2 sm:space-y-3 text-sm sm:text-base">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(cartSubtotal.toString(), currencyCode)}</span>
                </div>
                
                {giftWrapping && (
                  <div className="flex justify-between">
                    <span>Gift Wrapping</span>
                    <span>Rs. 120.00</span>
                  </div>
                )}
                
                {cartTax > 0 && (
                  <div className="flex justify-between">
                    <span>Tax</span>
                    <span>{formatPrice(cartTax.toString(), currencyCode)}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-xs sm:text-sm text-muted-foreground">
                  <span>Shipping</span>
                  <span>Calculated at checkout</span>
                </div>
                
                <Separator />
                
                <div className="flex justify-between text-base sm:text-lg font-semibold">
                  <span>Total</span>
                  <span>{formatPrice((cartTotal + giftWrappingCost).toString(), currencyCode)}</span>
                </div>
              </div>

              <Button 
                className="w-full mt-4 sm:mt-6 rounded-full bg-[#323232] text-white text-sm sm:text-base" 
                size="lg"
                asChild
              >
                <a href="/checkout" rel="noopener noreferrer">
                  <ShoppingBag className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                  Checkout
                </a>
              </Button>

              <div className="mt-3 sm:mt-4 text-center">
                <Link 
                  href="/shop" 
                  className="text-xs sm:text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  ← Continue Shopping
                </Link>
              </div>

              {/* Security & Trust Indicators */}
              <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t">
                <div className="text-xs text-muted-foreground text-center">
                  <p className="mb-2">Secure checkout with Shopify</p>
                  <p>Free shipping on orders over $50</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}