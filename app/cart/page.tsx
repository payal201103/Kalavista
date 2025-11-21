'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Minus, Plus, X, ShoppingBag, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { CartSkeleton } from '@/components/ui/loading-skeleton';
import { CartManager } from '@/lib/shopify/cart';
import { formatPrice } from '@/lib/shopify/products';
import { ShopifyCart } from '@/types/shopify';

export default function CartPage() {
  const [cart, setCart] = useState<ShopifyCart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingItems, setUpdatingItems] = useState<Set<string>>(new Set());

  const cartManager = CartManager.getInstance();

  useEffect(() => {
    const loadCart = async () => {
      try {
        const currentCart = await cartManager.getCurrentCart();
        setCart(currentCart);
      } catch (error) {
        console.error('Error loading cart:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCart();
  }, []);

  const updateItemQuantity = async (lineId: string, quantity: number) => {
    if (quantity < 1) {
      removeItem(lineId);
      return;
    }

    setUpdatingItems(prev => new Set(prev.add(lineId)));
    try {
      const updatedCart = await cartManager.updateItem(lineId, quantity);
      setCart(updatedCart);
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

  const removeItem = async (lineId: string) => {
    setUpdatingItems(prev => new Set(prev.add(lineId)));
    try {
      const updatedCart = await cartManager.removeItem(lineId);
      setCart(updatedCart);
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

  if (!cart || cart.lines.edges.length === 0) {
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

  const cartTotal = parseFloat(cart.estimatedCost.totalAmount.amount);
  const cartSubtotal = parseFloat(cart.estimatedCost.subtotalAmount.amount);
  const cartTax = cart.estimatedCost.totalTaxAmount 
    ? parseFloat(cart.estimatedCost.totalTaxAmount.amount) 
    : 0;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cart.lines.edges.map(({ node: line }) => {
            const merchandise = line.merchandise;
            const product = merchandise.product;
            const isUpdating = updatingItems.has(line.id);
            
            return (
              <Card key={line.id} className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    {/* Product Image */}
                    <div className="relative w-20 h-20 flex-shrink-0 overflow-hidden rounded-md border">
                      {merchandise.image ? (
                        <Image
                          src={merchandise.image.url}
                          alt={merchandise.image.altText || merchandise.title}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : product && product.images.edges[0] ? (
                        <Image
                          src={product.images.edges[0].node.url}
                          alt={product.images.edges[0].node.altText || merchandise.title}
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
                        href={`/products/${product?.handle}`}
                        className="font-medium hover:text-primary transition-colors"
                      >
                        {merchandise.title}
                      </Link>
                      
                      {/* Variant Options */}
                      {merchandise.selectedOptions.length > 0 && (
                        <div className="text-sm text-muted-foreground mt-1">
                          {merchandise.selectedOptions.map((option, index) => (
                            <span key={option.name}>
                              {option.name}: {option.value}
                              {index < merchandise.selectedOptions.length - 1 && ', '}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Price */}
                      <div className="mt-2">
                        <span className="font-semibold">
                          {formatPrice(
                            merchandise.price.amount,
                            merchandise.price.currencyCode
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
                            onClick={() => updateItemQuantity(line.id, line.quantity - 1)}
                            disabled={isUpdating || line.quantity <= 1}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center text-sm font-medium">
                            {line.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => updateItemQuantity(line.id, line.quantity + 1)}
                            disabled={isUpdating}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>

                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => removeItem(line.id)}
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
                          line.estimatedCost.totalAmount.amount,
                          line.estimatedCost.totalAmount.currencyCode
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
                  <span>{formatPrice(cartSubtotal.toString(), cart.estimatedCost.subtotalAmount.currencyCode)}</span>
                </div>
                
                {cartTax > 0 && (
                  <div className="flex justify-between">
                    <span>Tax</span>
                    <span>{formatPrice(cartTax.toString(), cart.estimatedCost.totalAmount.currencyCode)}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Shipping</span>
                  <span>Calculated at checkout</span>
                </div>
                
                <Separator />
                
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span>{formatPrice(cartTotal.toString(), cart.estimatedCost.totalAmount.currencyCode)}</span>
                </div>
              </div>

              <Button 
                className="w-full mt-6" 
                size="lg"
                asChild
              >
                <a href={cart.checkoutUrl} target="_blank" rel="noopener noreferrer">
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