import { useState, useCallback, useEffect } from 'react';
import { toast } from '@/hooks/use-toast';
import { 
  ShopifyCheckout, 
  CheckoutCreateInput, 
  AddressInput, 
  ShippingRate,
  CheckoutLineItemUpdateInput 
} from '@/types/shopify';
import {
  createCheckout,
  updateCheckout,
  updateCheckoutShippingAddress,
  updateCheckoutShippingLine,
  applyCheckoutDiscountCode,
  removeCheckoutDiscountCode,
  getCheckout
} from '@/lib/shopify/checkout';

export interface UseCheckoutReturn {
  checkout: ShopifyCheckout | null;
  isLoading: boolean;
  error: string | null;
  checkoutStep: 'cart' | 'shipping' | 'payment' | 'review';
  shippingRates: ShippingRate[];
  selectedShippingRate: ShippingRate | null;
  discountCodes: string[];
  
  // Checkout management
  createCheckoutFromCart: (cartId: string, email?: string) => Promise<void>;
  updateCheckoutItems: (items: CheckoutLineItemUpdateInput[]) => Promise<void>;
  
  // Address management
  setShippingAddress: (address: AddressInput) => Promise<void>;
  setBillingAddress: (address: AddressInput) => Promise<void>;
  
  // Shipping management
  selectShippingRate: (rate: ShippingRate) => Promise<void>;
  
  // Discount management
  applyDiscountCode: (code: string) => Promise<void>;
  removeDiscountCode: () => Promise<void>;
  
  // Navigation
  setCheckoutStep: (step: 'cart' | 'shipping' | 'payment' | 'review') => void;
  proceedToPayment: () => void;
  
  // Utilities
  getCheckoutUrl: () => string | null;
  refreshCheckout: () => Promise<void>;
  clearCheckout: () => void;
}

const CHECKOUT_STORAGE_KEY = 'shopify-checkout-id';

export function useCheckout(): UseCheckoutReturn {
  const [checkout, setCheckout] = useState<ShopifyCheckout | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'shipping' | 'payment' | 'review'>('cart');
  const [selectedShippingRate, setSelectedShippingRate] = useState<ShippingRate | null>(null);

  // Initialize checkout from storage on mount
  useEffect(() => {
    initializeCheckout();
  }, []);

  const initializeCheckout = async () => {
    try {
      if (typeof window !== 'undefined') {
        const checkoutId = localStorage.getItem(CHECKOUT_STORAGE_KEY);
        if (checkoutId) {
          setIsLoading(true);
          const existingCheckout = await getCheckout(checkoutId);
          setCheckout(existingCheckout);
        }
      }
    } catch (error) {
      console.error('Failed to initialize checkout:', error);
      // Clear invalid checkout ID
      localStorage.removeItem(CHECKOUT_STORAGE_KEY);
    } finally {
      setIsLoading(false);
    }
  };

  const createCheckoutFromCart = useCallback(async (cartId: string, email?: string) => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Get cart data first to create checkout
      const cartResponse = await fetch('/api/cart/' + cartId);
      const cartData = await cartResponse.json();
      
      if (!cartData.cart) {
        throw new Error('Cart not found');
      }

      const lineItems = cartData.cart.lines.edges.map((edge: any) => ({
        variantId: edge.node.merchandise.id,
        quantity: edge.node.quantity,
      }));

      const checkoutInput: CheckoutCreateInput = {
        lineItems,
        email,
      };

      const newCheckout = await createCheckout(checkoutInput);
      setCheckout(newCheckout);
      
      // Store checkout ID
      localStorage.setItem(CHECKOUT_STORAGE_KEY, newCheckout.id);
      
      toast({
        title: "Checkout created",
        description: "Ready to proceed with your order",
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create checkout';
      setError(errorMessage);
      console.error('Failed to create checkout:', err);
      
      toast({
        title: "Checkout failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateCheckoutItems = useCallback(async (items: CheckoutLineItemUpdateInput[]) => {
    if (!checkout) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const updatedCheckout = await updateCheckout(checkout.id, items);
      setCheckout(updatedCheckout);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update checkout';
      setError(errorMessage);
      console.error('Failed to update checkout:', err);
      
      toast({
        title: "Update failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [checkout]);

  const setShippingAddress = useCallback(async (address: AddressInput) => {
    if (!checkout) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const updatedCheckout = await updateCheckoutShippingAddress(checkout.id, address);
      setCheckout(updatedCheckout);
      
      toast({
        title: "Shipping address updated",
        description: "Address has been saved successfully",
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update shipping address';
      setError(errorMessage);
      console.error('Failed to update shipping address:', err);
      
      toast({
        title: "Address update failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [checkout]);

  const setBillingAddress = useCallback(async (address: AddressInput) => {
    if (!checkout) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      // Note: Shopify Storefront API handles billing address differently
      // This would typically be handled during payment processing
      setCheckout(prev => prev ? { ...prev, billingAddress: address as any } : null);
      
      toast({
        title: "Billing address updated",
        description: "Address has been saved successfully",
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update billing address';
      setError(errorMessage);
      console.error('Failed to update billing address:', err);
      
      toast({
        title: "Address update failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [checkout]);

  const selectShippingRate = useCallback(async (rate: ShippingRate) => {
    if (!checkout) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const updatedCheckout = await updateCheckoutShippingLine(checkout.id, rate.handle);
      setCheckout(updatedCheckout);
      setSelectedShippingRate(rate);
      
      toast({
        title: "Shipping method selected",
        description: `${rate.title} - ${rate.price.amount} ${rate.price.currencyCode}`,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to select shipping method';
      setError(errorMessage);
      console.error('Failed to select shipping method:', err);
      
      toast({
        title: "Shipping selection failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [checkout]);

  const applyDiscountCode = useCallback(async (code: string) => {
    if (!checkout) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const updatedCheckout = await applyCheckoutDiscountCode(checkout.id, code);
      setCheckout(updatedCheckout);
      
      toast({
        title: "Discount applied",
        description: `Discount code "${code}" has been applied`,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to apply discount code';
      setError(errorMessage);
      console.error('Failed to apply discount code:', err);
      
      toast({
        title: "Discount failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [checkout]);

  const removeDiscountCode = useCallback(async () => {
    if (!checkout) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      const updatedCheckout = await removeCheckoutDiscountCode(checkout.id);
      setCheckout(updatedCheckout);
      
      toast({
        title: "Discount removed",
        description: "Discount code has been removed",
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to remove discount code';
      setError(errorMessage);
      console.error('Failed to remove discount code:', err);
      
      toast({
        title: "Discount removal failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [checkout]);

  const proceedToPayment = useCallback(() => {
    if (checkout?.webUrl) {
      window.location.href = checkout.webUrl;
    }
  }, [checkout]);

  const getCheckoutUrl = useCallback(() => {
    return checkout?.webUrl || null;
  }, [checkout]);

  const refreshCheckout = useCallback(async () => {
    if (!checkout) return;
    
    try {
      setIsLoading(true);
      const refreshedCheckout = await getCheckout(checkout.id);
      setCheckout(refreshedCheckout);
    } catch (error) {
      console.error('Failed to refresh checkout:', error);
    } finally {
      setIsLoading(false);
    }
  }, [checkout]);

  const clearCheckout = useCallback(() => {
    setCheckout(null);
    setSelectedShippingRate(null);
    setCheckoutStep('cart');
    localStorage.removeItem(CHECKOUT_STORAGE_KEY);
  }, []);

  // Derived values
  const shippingRates = checkout?.availableShippingRates?.shippingRates || [];
  const discountCodes = checkout?.discountApplications?.edges
    ?.map(edge => edge.node.code)
    ?.filter((code): code is string => Boolean(code)) || [];

  return {
    checkout,
    isLoading,
    error,
    checkoutStep,
    shippingRates,
    selectedShippingRate,
    discountCodes,
    createCheckoutFromCart,
    updateCheckoutItems,
    setShippingAddress,
    setBillingAddress,
    selectShippingRate,
    applyDiscountCode,
    removeDiscountCode,
    setCheckoutStep,
    proceedToPayment,
    getCheckoutUrl,
    refreshCheckout,
    clearCheckout,
  };
}
