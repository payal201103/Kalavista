'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, X, ShoppingBag, ArrowRight } from 'lucide-react';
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
        {/* <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1> */}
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
            <Link href="/products">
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

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item) => {
            const isUpdating = updatingItems.has(item.id);
            const lineTotal = parseFloat(item.price.amount) * item.quantity;
            
            return (
              <Card key={item.id} className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    {/* Product Image */}
                    <div className="relative w-20 h-20 flex-shrink-0 overflow-hidden rounded-md border">
                      {item.image ? (
                        <Image
                          src={item.image.url}
                          alt={item.image.altText || item.title}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                          <span className="text-xs text-gray-400">No image</span>
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <Link 
                        href={item.productHandle ? `/products/${item.productHandle}` : '#'}
                        className="font-medium hover:text-primary transition-colors"
                      >
                        {item.title}
                      </Link>
                      
                      {/* Variant Options */}
                      {item.selectedOptions.length > 0 && (
                        <div className="text-sm text-muted-foreground mt-1">
                          {item.selectedOptions.map((option, index) => (
                            <span key={option.name}>
                              {option.name}: {option.value}
                              {index < item.selectedOptions.length - 1 && ', '}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Price */}
                      <div className="mt-2">
                        <span className="font-semibold">
                          {formatPrice(
                            item.price.amount,
                            item.price.currencyCode
                          )}
                        </span>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                            disabled={isUpdating || item.quantity <= 1}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center text-sm font-medium">
                            {item.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                            disabled={isUpdating}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>

                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => handleRemoveItem(item.id)}
                          disabled={isUpdating}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Line Total */}
                    <div className="text-right">
                      <div className="font-semibold">
                        {formatPrice(
                          lineTotal.toString(),
                          item.price.currencyCode
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(cartSubtotal.toString(), currencyCode)}</span>
                </div>
                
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
                  <span>{formatPrice(cartTotal.toString(), currencyCode)}</span>
                </div>
              </div>

              <Button 
                className="w-full mt-6" 
                size="lg"
                asChild
              >
                <a href="/checkout"  rel="noopener noreferre">
                  Proceed to Checkout
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>

              <div className="mt-4 text-center">
                <Link 
                  href="/" 
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  ← Continue Shopping
                </Link>
              </div>

              {/* Security & Trust Indicators */}
              <div className="mt-6 pt-6 border-t">
                <div className="text-xs text-muted-foreground text-center">
                  <p className="mb-2"> Secure checkout with Shopify</p>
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