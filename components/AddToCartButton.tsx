'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { CartManager } from '@/lib/shopify/cart';
import { ShopifyVariant } from '@/types/shopify';

interface AddToCartButtonProps {
  variantId: string;
  variant: ShopifyVariant;
  productTitle: string;
  quantity?: number;
  className?: string;
  disabled?: boolean;
}

export default function AddToCartButton({
  variantId,
  variant,
  productTitle,
  quantity = 1,
  className,
  disabled,
}: AddToCartButtonProps) {
  const [isAdding, setIsAdding] = useState(false);
  const cartManager = CartManager.getInstance();

  const handleAddToCart = async () => {
    if (!variant.availableForSale || disabled) return;

    setIsAdding(true);
    try {
      await cartManager.addItem(variantId, quantity);
      toast.success('Added to cart!', {
        description: `${quantity} x ${productTitle} added to your cart.`,
      });
    } catch (error) {
      toast.error('Failed to add to cart', {
        description: 'Please try again.',
      });
      console.error('Error adding to cart:', error);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Button
      onClick={handleAddToCart}
      disabled={!variant.availableForSale || isAdding || disabled}
      className={className}
      size="lg"
    >
      <ShoppingCart className="mr-2 h-4 w-4" />
      {isAdding ? 'Adding...' : variant.availableForSale ? 'Add to Cart' : 'Out of Stock'}
    </Button>
  );
}

