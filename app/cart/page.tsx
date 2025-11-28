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
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-md mx-auto">
          <ShoppingBag className="h-24 w-24 mx-auto mb-6 text-muted-foreground" />
          <h1 className="text-2xl font-bold mb-4">Your cart is empty</h1>
          <p className="text-muted-foreground mb-8">
            Discover amazing products and add them to your cart to get started.
          </p>
          <Button asChild size="lg">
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
    <div className="px-4 py-8 min-h-[calc(100vh-200px)]">
      {/* Header */}
      <div className="flex justify-center border-b items-center mb-8">
        <div className='flex items-center justify-center py-10'>
          <h1 className="text-[#B50141]  font-barlow text-4xl lg:text-5xl font-semibold">Cart</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
        {/* Left Side - Cart Items */}
        <div className="lg:col-span-2">
          {/* Cart Table Header */}
          <div className="mb-6">
            <div className="grid grid-cols-12 gap-4 px-4 py-3 bg-gray-100 text-sm font-medium text-gray-700 rounded-t-lg">
              <div className="col-span-6">Product</div>
              <div className="col-span-3 text-center">Quantity</div>
              <div className="col-span-3 text-right">Total</div>
            </div>
          </div>

          {/* Cart Items */}
          <div className="space-y-4">
            {cartItems.map((item) => {
              const isUpdating = updatingItems.has(item.id);
              const lineTotal = parseFloat(item.price.amount) * item.quantity;
              
              return (
                <div
                  key={item.id}
                  className="grid grid-cols-12 gap-4 items-center border-b pb-4"
                >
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
                      <div className="flex-1">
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
              );
            })}
          </div>

          {/* Gift Wrapping & Message */}
          <div className="mt-8 space-y-4">
            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <input
                type="checkbox"
                id="gift-wrapping"
                checked={giftWrapping}
                onChange={(e) => setGiftWrapping(e.target.checked)}
                className="mt-1"
              />
              <label htmlFor="gift-wrapping" className="text-sm text-gray-700 flex-1">
                <span className="font-medium">Gift Wrapping For Rs. 120.00,</span> please gift wrap all the products in this order.
              </label>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <input
                type="text"
                placeholder="Gift message"
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
              />
            </div>
          </div>
        </div>

        {/* Right Side - Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
              
              <div className="space-y-3">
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
                
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Shipping</span>
                  <span>Calculated at checkout</span>
                </div>
                
                <Separator />
                
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>{formatPrice((cartTotal + giftWrappingCost).toString(), currencyCode)}</span>
                </div>
              </div>

              <Button 
                className="w-full mt-6 rounded-full bg-[#323232] text-white" 
                size="lg"
                asChild
              >
                <a href="/checkout" rel="noopener noreferrer">
                  <ShoppingBag className="mr-2 h-5 w-5" />
                  Checkout
                </a>
              </Button>

              <div className="mt-4 text-center">
                <Link 
                  href="/shop" 
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  ← Continue Shopping
                </Link>
              </div>

              {/* Security & Trust Indicators */}
              <div className="mt-6 pt-6 border-t">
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