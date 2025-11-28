'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/contexts/CartProvider';
import { useRazorpay } from '@/hooks/use-razorpay';
import { formatPrice } from '@/lib/shopify/products';
import type { RazorpayResponse } from '@/types/razorpay';
import { CustomerManager } from '@/lib/shopify/customers';
import { ShopifyCustomer } from '@/types/shopify';
import Link from 'next/link';
import Image from 'next/image';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartItems, subtotal } = useCart();
  const {
    isLoaded: isRazorpayLoaded,
    createOrder: createRazorpayOrder,
    isLoading: isPaymentLoading,
  } = useRazorpay();

  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    phone: '',
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [customer, setCustomer] = useState<ShopifyCustomer | null>(null);
  const customerManager = CustomerManager.getInstance();

  // Memoize custom tailoring info for all cart items to avoid localStorage reads on every render
  const customTailoringData = useMemo(() => {
    if (typeof window === 'undefined' || cartItems.length === 0) return new Map();

    const dataMap = new Map<string, {
      customTailoringInfo: {
        isCustomTailored: boolean;
        customSize?: string;
        customSizes?: Array<{ uniqueId: string; customSize: string; timestamp: number }>;
      } | null;
      customSizes: string[];
    }>();

    cartItems.forEach((item) => {
      try {
        const lineItemKey = `custom-tailoring-${item.id}`;
        const variantKey = `custom-tailoring-${item.variantId}`;

        let customTailoringInfo: {
          isCustomTailored: boolean;
          customSize?: string;
          customSizes?: Array<{ uniqueId: string; customSize: string; timestamp: number }>;
        } | null = null;
        let customSizes: string[] = [];

        const lineItemData = localStorage.getItem(lineItemKey);
        if (lineItemData) {
          customTailoringInfo = JSON.parse(lineItemData);
          if (customTailoringInfo?.customSizes && Array.isArray(customTailoringInfo.customSizes)) {
            customSizes = customTailoringInfo.customSizes.map((s: { customSize: string }) => s.customSize);
          } else if (customTailoringInfo?.customSize) {
            customSizes = [customTailoringInfo.customSize];
          }
        } else {
          const variantData = localStorage.getItem(variantKey);
          if (variantData) {
            customTailoringInfo = JSON.parse(variantData);
            if (customTailoringInfo?.customSize) {
              customSizes = [customTailoringInfo.customSize];
            }
          }
        }

        dataMap.set(item.id, { customTailoringInfo, customSizes });
      } catch (error) {
        if (process.env.NODE_ENV === 'development') {
          console.warn('Failed to read custom tailoring info:', error);
        }
        dataMap.set(item.id, { customTailoringInfo: null, customSizes: [] });
      }
    });

    return dataMap;
  }, [cartItems]);

  // Form validation
  const isFormValid = useMemo(() => {
    return (
      formData.email.trim() !== '' &&
      formData.firstName.trim() !== '' &&
      formData.lastName.trim() !== '' &&
      formData.address.trim() !== '' &&
      formData.city.trim() !== '' &&
      formData.state.trim() !== '' &&
      formData.zip.trim() !== '' &&
      formData.phone.trim() !== ''
    );
  }, [formData]);

  // Check authentication and load customer data
  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (!customerManager.isSignedIn()) {
          // Redirect to login with return URL
          router.push('/login?returnUrl=/checkout');
          return;
        }

        // Load customer data
        const currentCustomer = await customerManager.getCurrentCustomer();
        if (currentCustomer) {
          setCustomer(currentCustomer);
          // Pre-fill form with customer data
          setFormData(prev => ({
            ...prev,
            email: currentCustomer.email || '',
            firstName: currentCustomer.firstName || '',
            lastName: currentCustomer.lastName || '',
            phone: currentCustomer.phone || '',
          }));

          // Pre-fill with default address if available
          if (currentCustomer.defaultAddress) {
            const addr = currentCustomer.defaultAddress;
            setFormData(prev => ({
              ...prev,
              address: addr.address1 || '',
              city: addr.city || '',
              state: addr.province || '',
              zip: addr.zip || '',
            }));
          }
        }
      } catch (error) {
        console.error('Error checking authentication:', error);
        // If there's an error, redirect to login
        router.push('/login?returnUrl=/checkout');
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuth();
  }, [router]);

  // Show loading state while checking authentication
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#323232] mx-auto mb-4"></div>
          <p className="text-gray-600">Loading checkout...</p>
        </div>
      </div>
    );
  }

  if (!cart || cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md w-full">
          <p className="text-gray-600 mb-4">Your cart is empty.</p>
          <Link
            href="/shop"
            className="inline-block bg-[#323232] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#5a1a3d] transition-all"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const handlePaymentWithRazorpay = async () => {
    if (!isRazorpayLoaded) {
      alert('Razorpay is loading, please wait...');
      return;
    }

    if (!isFormValid) {
      alert('Please fill in all required fields');
      return;
    }

    setIsProcessing(true);

    try {
      const razorpayOrderResponse = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: subtotal,
          currency: 'INR',
          receipt: `receipt_${Date.now()}`,
          notes: {
            cart_id: cart.id,
            customer_email: formData.email,
          },
        }),
      });

      const razorpayOrderResult = await razorpayOrderResponse.json();
      if (!razorpayOrderResult.success) {
        throw new Error(razorpayOrderResult.error || 'Failed to create payment order');
      }

      createRazorpayOrder({
        amount: razorpayOrderResult.order.amount,
        currency: razorpayOrderResult.order.currency,
        name: 'My Store',
        description: `Order for ${cartItems.length} item(s)`,
        order_id: razorpayOrderResult.order.id,
        prefill: {
          name: `${formData.firstName} ${formData.lastName}`,
          email: formData.email,
          contact: formData.phone,
        },
        handler: async (response: RazorpayResponse) => {
          await handlePaymentSuccess(response);
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
      });
    } catch (error) {
      console.error('Payment error:', error);
      alert('Failed to process payment. Please try again.');
      setIsProcessing(false);
    }
  };

  const handlePaymentSuccess = async (paymentResponse: RazorpayResponse) => {
    try {
      if (!cart) {
        alert('Cart not found. Please try again.');
        setIsProcessing(false);
        return;
      }

      // Prepare shipping address
      const shippingAddress = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zip: formData.zip,
        phone: formData.phone || '',
        country: 'IN', // Default to India, can be made configurable
      };

      // Check if any cart items have custom tailoring and collect custom size info
      // Use the memoized customTailoringData instead of reading from localStorage again
      const customTailoringInfo: Array<{ variantId: string; productTitle: string; customSize: string }> = [];
      let hasCustomTailoring = false;

      cartItems.forEach(item => {
        const tailoringData = customTailoringData.get(item.id);
        if (tailoringData?.customTailoringInfo) {
          hasCustomTailoring = true;
          const { customTailoringInfo: data, customSizes } = tailoringData;

          // Handle both old format (single customSize) and new format (array of customSizes)
          if (customSizes.length > 0) {
            customSizes.forEach((customSize: string) => {
              customTailoringInfo.push({
                variantId: item.variantId,
                productTitle: item.title,
                customSize: customSize || 'CUSTOM TAILORED'
              });
            });
          } else if (data.customSize) {
            // Single custom size (legacy format)
            customTailoringInfo.push({
              variantId: item.variantId,
              productTitle: item.title,
              customSize: data.customSize || 'CUSTOM TAILORED'
            });
          }
        }
      });

      const verificationResponse = await fetch('/api/razorpay/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpay_order_id: paymentResponse.razorpay_order_id,
          razorpay_payment_id: paymentResponse.razorpay_payment_id,
          razorpay_signature: paymentResponse.razorpay_signature,
          cart_id: cart.id,
          email: formData.email,
          shipping_address: shippingAddress,
          billing_address: shippingAddress, // Using same address for billing
          hasCustomTailoring,
          customTailoringInfo,
        }),
      });

      const verificationResult = await verificationResponse.json();

      if (verificationResult.success && verificationResult.order) {
        // Clean up custom tailoring localStorage entries after successful order
        if (typeof window !== 'undefined') {
          cartItems.forEach(item => {
            const customTailoringKey = `custom-tailoring-${item.variantId}`;
            try {
              localStorage.removeItem(customTailoringKey);
            } catch (error) {
              console.warn('Failed to remove custom tailoring data from localStorage:', error);
            }
          });
        }

        // Store full order data in sessionStorage to avoid re-fetching
        if (verificationResult.orderData) {
          sessionStorage.setItem(`order-${verificationResult.order.orderNumber}`, JSON.stringify(verificationResult.orderData));
        }

        // Redirect to success page with order ID and key if available
        const successUrl = new URL('/checkout/success', window.location.origin);
        successUrl.searchParams.set('orderId', verificationResult.order.orderNumber.toString());
        if (verificationResult.orderKey) {
          successUrl.searchParams.set('key', verificationResult.orderKey);
        }
        window.location.href = successUrl.toString();
      } else {
        // Payment verified but order creation failed - redirect to failure page
        const errorMessage = verificationResult.error || verificationResult.details || 'Order creation failed';
        const paymentOrderId = paymentResponse.razorpay_order_id;
        const paymentId = paymentResponse.razorpay_payment_id;

        // Redirect to failure page with payment details
        const failureUrl = new URL('/checkout/failure', window.location.origin);
        failureUrl.searchParams.set('payment_order_id', paymentOrderId);
        failureUrl.searchParams.set('payment_id', paymentId);
        failureUrl.searchParams.set('error', encodeURIComponent(errorMessage));

        window.location.href = failureUrl.toString();
      }
    } catch (error) {
      console.error('Payment verification error:', error);
      // On error, redirect to failure page with available payment info
      const failureUrl = new URL('/checkout/failure', window.location.origin);
      if (paymentResponse?.razorpay_order_id) {
        failureUrl.searchParams.set('payment_order_id', paymentResponse.razorpay_order_id);
      }
      if (paymentResponse?.razorpay_payment_id) {
        failureUrl.searchParams.set('payment_id', paymentResponse.razorpay_payment_id);
      }
      failureUrl.searchParams.set('error', encodeURIComponent(error instanceof Error ? error.message : 'Unknown error occurred'));

      window.location.href = failureUrl.toString();
    } finally {
      setIsProcessing(false);
    }
  };

  // const handleShopifyCheckout = () => {
  //   if (cart.checkoutUrl) {
  //     window.location.href = cart.checkoutUrl;
  //   }
  // };

  return (
    <>
      <div className="flex items-center justify-center py-10  lg:mx-20 mx-4 border-b ">
        <h1 className="font-barlow text-[#B50141]  text-5xl font-semibold">Checkout</h1>
      </div>
      <div className="min-h-screen flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-5xl bg-white rounded-2xl shadow-2xl p-8 grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Left Side: Shipping Info */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 mb-6">
              <h2 className="text-2xl font-bold font-cardo text-gray-800">Shipping Information</h2>
              {customer && (
                <div className="text-sm text-gray-600 font-jost break-words min-w-0">
                  Signed in as <span className="font-semibold text-[#323232] break-all">{customer.email}</span>
                </div>
              )}
            </div>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-semibold font-jost text-gray-700 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-[#323232] outline-none"
                  placeholder="your@email.com"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold font-jost text-gray-700 mb-1">First Name *</label>
                  <input
                    placeholder="First Name"
                    type="text"
                    required
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-[#323232] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold font-jost text-gray-700 mb-1">Last Name *</label>
                  <input
                    placeholder="Last Name"
                    type="text"
                    required
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-[#323232] outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold font-jost text-gray-700 mb-1">Address *</label>
                <input
                  placeholder="Address"
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-[#323232] outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold font-jost text-gray-700 mb-1">City *</label>
                  <input
                    placeholder="City"
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-[#323232] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold font-jost text-gray-700 mb-1">State *</label>
                  <input
                    placeholder="State"
                    type="text"
                    required
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-[#323232] outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold font-jost text-gray-700 mb-1">ZIP Code *</label>
                  <input
                    placeholder="ZIP Code"
                    type="text"
                    required
                    value={formData.zip}
                    onChange={(e) => setFormData({ ...formData, zip: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-[#323232] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold font-jost text-gray-700 mb-1">Phone *</label>
                  <input
                    placeholder="Phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:border-[#323232] outline-none"
                  />
                </div>
              </div>
            </form>
          </div>

          {/* Right Side: Order Summary */}
          <div>
            <h2 className="text-2xl font-bold font-cardo text-gray-800 mb-6">Order Summary</h2>
            <div className="rounded-2xl border border-gray-200 p-6 shadow-inner">
              <div className="space-y-4 mb-4">
                {cartItems.map((item) => {
                  const sizeOption = item.selectedOptions.find(opt => opt.name.toLowerCase() === 'size');
                  const otherOptions = item.selectedOptions.filter(opt => opt.name.toLowerCase() !== 'size');

                  // Get pre-computed custom tailoring data
                  const tailoringData = customTailoringData.get(item.id) || { customTailoringInfo: null, customSizes: [] };
                  const { customSizes } = tailoringData;

                  // Calculate regular sizes: total quantity - custom sizes count
                  const hasCustomSizes = customSizes.length > 0;
                  const regularSizeCount = hasCustomSizes ? item.quantity - customSizes.length : 0;
                  const displaySize = sizeOption?.value;

                  return (
                    <div key={item.id} className="bg-white rounded-lg border border-gray-200 p-4">
                      <div className="flex gap-4">
                        {/* Product Image */}
                        {item.image && (
                          <div className="relative w-20 h-20 flex-shrink-0 bg-gray-100 rounded-md overflow-hidden">
                            <Image
                              src={item.image.url}
                              alt={item.image.altText || item.title}
                              fill
                              className="object-cover"
                              sizes="80px"
                            />
                          </div>
                        )}

                        {/* Product Details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900 text-sm mb-2 line-clamp-2">
                            {item.title}
                          </h3>

                          {/* Variant Information */}
                          {(item.selectedOptions.length > 0 || hasCustomSizes || regularSizeCount > 0) && (
                            <div className="flex flex-col gap-1.5 mb-2">
                              {/* Display Custom Sizes */}
                              {hasCustomSizes && (
                                <div className="flex flex-col gap-1">
                                  <span className="text-xs text-gray-600 font-jost">Custom Sizes ({customSizes.length}):</span>
                                  <div className="flex flex-col gap-0.5 pl-2">
                                    {customSizes.map((size: string, idx: number) => (
                                      <div key={idx} className="flex items-center gap-1.5">
                                        <span className="text-xs text-gray-500 font-jost">•</span>
                                        <span className="text-xs font-medium text-gray-800 font-jost">
                                          {size}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Display Regular Sizes - calculated from quantity difference */}
                              {regularSizeCount > 0 && displaySize && (
                                <div className="flex flex-col gap-1">
                                  <span className="text-xs text-gray-600 font-jost">Regular Sizes ({regularSizeCount}):</span>
                                  <div className="flex flex-col gap-0.5 pl-2">
                                    {Array.from({ length: regularSizeCount }).map((_, idx) => (
                                      <div key={idx} className="flex items-center gap-1.5">
                                        <span className="text-xs text-gray-500 font-jost">•</span>
                                        <span className="text-xs font-medium text-gray-800 font-jost">
                                          {displaySize}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {/* Display regular size if no custom sizes tracked but sizeOption exists */}
                              {!hasCustomSizes && regularSizeCount === 0 && displaySize && (
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-gray-600 font-jost">Size:</span>
                                  <span className="text-xs font-medium text-gray-800 font-jost">
                                    {displaySize}
                                  </span>
                                </div>
                              )}

                              {otherOptions.map((option, idx) => (
                                <div key={idx} className="flex items-center gap-2">
                                  <span className="text-xs text-gray-600 font-jost capitalize">
                                    {option.name}:
                                  </span>
                                  <span className="text-xs font-medium text-gray-800 font-jost">
                                    {option.value}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="flex justify-between items-center mt-2">
                            <span className="text-xs text-gray-500">Qty: {item.quantity}</span>
                            <span className="text-sm font-semibold text-gray-900">
                              {formatPrice(item.price.amount, item.price.currencyCode)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t pt-4 mt-2 flex justify-between font-semibold font-jost text-gray-800">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal.toString(), 'INR')}</span>
              </div>

              <div className="mt-6 space-y-3">
                {isRazorpayLoaded ? (
                  <button
                    onClick={handlePaymentWithRazorpay}
                    disabled={
                      isProcessing ||
                      isPaymentLoading ||
                      !isFormValid
                    }
                    className={`w-full py-3 rounded-xl font-semibold transition-all ${isProcessing || isPaymentLoading || !isFormValid
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-[#323232] text-white hover:bg-[#323232]/80'
                      }`}
                  >
                    {isProcessing || isPaymentLoading ? 'Processing...' : 'Pay with Razorpay'}
                  </button>
                ) : (
                  <div className="text-sm text-gray-500 text-center">
                    Loading Razorpay...
                  </div>
                )}

                {/* <button
                onClick={handleShopifyCheckout}
                className="w-full bg-[#323232]/20 text-gray-800 py-3 rounded-xl font-semibold hover:bg-gray-200 transition-all"
              >
                Use Shopify Checkout
              </button> */}
              </div>

              <p className="text-xs text-gray-500 mt-4 font-jost text-center">
                Secure payment processing via Razorpay
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}