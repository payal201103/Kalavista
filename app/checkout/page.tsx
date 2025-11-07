'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import {
  CreditCard,
  Lock,
  Truck,
  MapPin,
  Mail,
  Phone,
  Package,
  Tag,
  ArrowLeft,
  Check,
  X,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { CartManager } from '@/lib/shopify/cart';
import { useRazorpay } from '@/hooks/use-razorpay';
import type { RazorpayResponse } from '@/types/razorpay';
import { formatPrice } from '@/lib/shopify/products';
import { ShopifyCart } from '@/types/shopify';
import Image from 'next/image';

interface ShippingAddress {
  firstName: string;
  lastName: string;
  company?: string;
  address1: string;
  address2?: string;
  city: string;
  province: string;
  country: string;
  zip: string;
  phone?: string;
}

interface DiscountInfo {
  valid: boolean;
  code?: string;
  title?: string;
  summary?: string;
  percentage?: number;
  error?: string;
}

function CheckoutPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const cartId = searchParams.get('cartId');
  const { isLoaded: isRazorpayLoaded, createOrder: createRazorpayOrder, isLoading: isPaymentLoading } = useRazorpay();

  const [cart, setCart] = useState<ShopifyCart | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [razorpayOrderId, setRazorpayOrderId] = useState<string | null>(null);

  // Form data
  const [email, setEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    firstName: '',
    lastName: '',
    company: '',
    address1: '',
    address2: '',
    city: '',
    province: '',
    country: 'IN', // Changed to India as default since you're using INR
    zip: '',
    phone: ''
  });
  const [billingAddress, setBillingAddress] = useState<ShippingAddress>({
    firstName: '',
    lastName: '',
    company: '',
    address1: '',
    address2: '',
    city: '',
    province: '',
    country: 'IN', // Changed to India as default since you're using INR
    zip: '',
    phone: ''
  });
  const [billingAddressSameAsShipping, setBillingAddressSameAsShipping] = useState(true);
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<DiscountInfo | null>(null);
  const [isValidatingDiscount, setIsValidatingDiscount] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');

  // Pricing calculations
  const subtotal = parseFloat(cart?.estimatedCost.subtotalAmount.amount || '0');
  const shipping = 15.99; // Mock shipping cost
  const tax = subtotal * 0.08; // Mock 8% tax
  const discountAmount = appliedDiscount?.valid ? subtotal * 0.1 : 0; // Mock 10% discount
  const total = subtotal + shipping + tax - discountAmount;
  const currencyCode = cart?.estimatedCost.totalAmount.currencyCode || 'INR';

  useEffect(() => {
    const loadCart = async () => {
      try {
        setIsLoading(true);
        const cartManager = CartManager.getInstance();

        let currentCart: ShopifyCart | null = null;

        if (cartId) {
          // Try to load specific cart
          try {
            currentCart = await cartManager.getCart(cartId);
          } catch (err) {
            console.warn('Could not load cart with ID:', cartId);
          }
        }

        // Fallback to current cart
        if (!currentCart) {
          currentCart = await cartManager.getCurrentCart();
        }

        if (!currentCart || !currentCart.lines.edges.length) {
          toast.error('Your cart is empty');
          router.push('/cart');
          return;
        }

        setCart(currentCart);
      } catch (error) {
        console.error('Error loading cart:', error);
        setError('Failed to load cart data');
        toast.error('Failed to load cart');
      } finally {
        setIsLoading(false);
      }
    };

    loadCart();
  }, [cartId, router]);

  const validateDiscountCode = async () => {
    if (!discountCode.trim()) return;

    setIsValidatingDiscount(true);
    try {
      const response = await fetch('/api/discount/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: discountCode.trim() })
      });

      const result = await response.json();

      if (result.valid) {
        setAppliedDiscount(result.discount);
        toast.success(`Discount "${result.discount.title}" applied!`);
      } else {
        setAppliedDiscount({ valid: false, error: result.error });
        toast.error(result.error || 'Invalid discount code');
      }
    } catch (error) {
      setAppliedDiscount({ valid: false, error: 'Failed to validate discount code' });
      toast.error('Failed to validate discount code');
    } finally {
      setIsValidatingDiscount(false);
    }
  };

  const removeDiscount = () => {
    setAppliedDiscount(null);
    setDiscountCode('');
    toast.success('Discount removed');
  };

  const processPayment = async () => {
    if (!cart) return;

    if (!isRazorpayLoaded) {
      toast.error('Payment system is loading. Please wait...');
      return;
    }

    setIsProcessing(true);
    try {
      // Create Razorpay order first
      const razorpayOrderResponse = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: total,
          currency: currencyCode,
          receipt: `receipt_${Date.now()}`,
          notes: {
            email,
            customer_name: `${shippingAddress.firstName} ${shippingAddress.lastName}`,
          },
        }),
      });

      const razorpayOrderResult = await razorpayOrderResponse.json();

      if (!razorpayOrderResult.success) {
        throw new Error(razorpayOrderResult.error || 'Failed to create payment order');
      }

      setRazorpayOrderId(razorpayOrderResult.order.id);

      // Launch Razorpay checkout
      createRazorpayOrder({
        amount: razorpayOrderResult.order.amount,
        currency: razorpayOrderResult.order.currency,
        name: process.env.NEXT_PUBLIC_STOREFRONT_NAME || 'Threads Realm',
        description: `Order for ${cart.lines.edges.length} item(s)`,
        order_id: razorpayOrderResult.order.id,
        handler: async (response: RazorpayResponse) => {
          await handlePaymentSuccess(response);
        },
        prefill: {
          name: `${shippingAddress.firstName} ${shippingAddress.lastName}`,
          email: email,
          contact: shippingAddress.phone,
        },
        theme: {
          color: process.env.NEXT_PUBLIC_STOREFRONT_BRAND_COLOR || '#1a1a1a',
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
            toast.error('Payment cancelled');
          },
        },
      });
    } catch (error) {
      console.error('Payment initialization error:', error);
      toast.error(error instanceof Error ? error.message : 'Payment initialization failed');
      setIsProcessing(false);
    }
  };

  const handlePaymentSuccess = async (paymentResponse: RazorpayResponse) => {
    try {
      // Verify payment with Razorpay
      const verificationResponse = await fetch('/api/razorpay/verify-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          razorpay_order_id: paymentResponse.razorpay_order_id,
          razorpay_payment_id: paymentResponse.razorpay_payment_id,
          razorpay_signature: paymentResponse.razorpay_signature,
        }),
      });

      const verificationResult = await verificationResponse.json();

      if (!verificationResult.success) {
        throw new Error('Payment verification failed');
      }

      // Now create the Shopify order with verified payment
      const orderData = {
        email,
        lineItems: cart!.lines.edges.map(edge => ({
          variantId: edge.node.merchandise.id,
          quantity: edge.node.quantity
        })),
        shippingAddress,
        billingAddress: billingAddressSameAsShipping ? shippingAddress : billingAddress,
        discountCodes: appliedDiscount?.valid ? [{
          code: appliedDiscount.code!,
          percentage: appliedDiscount.percentage || 10
        }] : [],
        customAttributes: [
          { key: 'checkout_type', value: 'custom' },
          { key: 'payment_method', value: 'razorpay' },
          { key: 'payment_gateway', value: 'razorpay' }
        ],
        paymentDetails: {
          paymentMethod: 'razorpay',
          transactionId: paymentResponse.razorpay_payment_id,
          orderId: paymentResponse.razorpay_order_id,
          signature: paymentResponse.razorpay_signature,
          amount: total.toFixed(2),
          currencyCode,
          status: 'paid'
        }
      };

      // Create Shopify order
      const orderResponse = await fetch('/api/order/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData)
      });

      const orderResult = await orderResponse.json();

      if (orderResult.success) {
        // Clear cart after successful order
        const cartManager = CartManager.getInstance();
        await cartManager.clearCart();

        // Extract numeric order ID from the GID
        const numericOrderId = orderResult.order.id.replace('gid://shopify/Order/', '');

        // Redirect to success page with just the order ID
        router.push(`/checkout/success?orderId=${numericOrderId}`);
        toast.success('Order placed successfully!');
      } else {
        throw new Error(orderResult.error || 'Order creation failed');
      }
    } catch (error) {
      console.error('Payment verification/order creation error:', error);
      toast.error(error instanceof Error ? error.message : 'Order creation failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const validateStep = (step: number) => {
    switch (step) {
      case 1:
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return email && emailRegex.test(email.trim());
      case 2:
        return shippingAddress.firstName && shippingAddress.lastName &&
          shippingAddress.address1 && shippingAddress.city &&
          shippingAddress.province && shippingAddress.zip;
      case 3:
        return paymentMethod;
      default:
        return false;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading checkout...</p>
        </div>
      </div>
    );
  }

  if (error || !cart) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Checkout Error</h2>
              <p className="text-muted-foreground mb-4">{error || 'Cart not found'}</p>
              <Button onClick={() => router.push('/cart')} variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Cart
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Checkout</h1>
          <Button onClick={() => router.push('/cart')} variant="ghost">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Cart
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Checkout Form */}
          <div className="space-y-6">
            {/* Step 1: Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${currentStep >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'
                    }`}>
                    {validateStep(1) ? <Check className="h-4 w-4" /> : '1'}
                  </div>
                  Contact Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                {validateStep(1) && (
                  <Button
                    onClick={() => setCurrentStep(2)}
                    className="w-full"
                  >
                    Continue to Shipping
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Step 2: Shipping Address */}
            {currentStep >= 2 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${currentStep >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200'
                      }`}>
                      {validateStep(2) ? <Check className="h-4 w-4" /> : '2'}
                    </div>
                    Shipping Address
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={shippingAddress.firstName}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, firstName: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={shippingAddress.lastName}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, lastName: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="company">Company (Optional)</Label>
                    <Input
                      id="company"
                      value={shippingAddress.company}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, company: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="address1">Address</Label>
                    <Input
                      id="address1"
                      value={shippingAddress.address1}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, address1: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="address2">Apartment, suite, etc. (Optional)</Label>
                    <Input
                      id="address2"
                      value={shippingAddress.address2}
                      onChange={(e) => setShippingAddress({ ...shippingAddress, address2: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        value={shippingAddress.city}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="province">State/Province</Label>
                      <Input
                        id="province"
                        value={shippingAddress.province}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, province: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="zip">ZIP/Postal Code</Label>
                      <Input
                        id="zip"
                        value={shippingAddress.zip}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, zip: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone (Optional)</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="phone"
                        type="tel"
                        value={shippingAddress.phone}
                        onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  {validateStep(2) && (
                    <Button
                      onClick={() => setCurrentStep(3)}
                      className="w-full"
                    >
                      Continue to Payment
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Step 3: Payment */}
            {currentStep >= 3 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${currentStep >= 3 ? 'bg-blue-600 text-white' : 'bg-gray-200'
                      }`}>
                      {validateStep(3) ? <Check className="h-4 w-4" /> : '3'}
                    </div>
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center space-x-3">
                      <div className="flex-shrink-0">
                        <CreditCard className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium text-blue-900">Secure Payment with Razorpay</h4>
                        <p className="text-sm text-blue-700">
                          Pay securely with credit card, debit card, UPI, or net banking
                        </p>
                      </div>
                    </div>
                  </div>

                  {!isRazorpayLoaded && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <div className="flex items-center space-x-2">
                        <Loader2 className="h-4 w-4 animate-spin text-yellow-600" />
                        <span className="text-sm text-yellow-700">Loading payment system...</span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="billing-same"
                      checked={billingAddressSameAsShipping}
                      onCheckedChange={(checked) => setBillingAddressSameAsShipping(!!checked)}
                    />
                    <Label htmlFor="billing-same">Billing address same as shipping</Label>
                  </div>

                  <Button
                    onClick={processPayment}
                    disabled={isProcessing || !validateStep(3) || !isRazorpayLoaded || isPaymentLoading}
                    className="w-full"
                    size="lg"
                  >
                    {isProcessing || isPaymentLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        {isProcessing ? 'Processing Payment...' : 'Loading Payment...'}
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4 mr-2" />
                        Pay Securely - {formatPrice(total.toString(), currencyCode)}
                      </>
                    )}
                  </Button>

                  <div className="text-center">
                    <p className="text-xs text-gray-500">
                      Secured by Razorpay • Your payment information is encrypted
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Cart Items */}
                <div className="space-y-3">
                  {cart.lines.edges.map((edge) => {
                    const item = edge.node;
                    const product = item.merchandise.product;
                    const image = item.merchandise.image || product?.images.edges[0]?.node;

                    return (
                      <div key={item.id} className="flex items-center space-x-3">
                        {image && (
                          <div className="relative w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
                            <Image
                              src={image.url}
                              alt={image.altText || product?.title || 'Product'}
                              fill
                              className="object-cover"
                            />
                            <Badge className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0 flex items-center justify-center text-xs">
                              {item.quantity}
                            </Badge>
                          </div>
                        )}
                        <div className="flex-1">
                          <h4 className="font-medium">{product?.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            {item.merchandise.selectedOptions.map(option =>
                              `${option.name}: ${option.value}`
                            ).join(', ')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">
                            {formatPrice(
                              (parseFloat(item.merchandise.price.amount) * item.quantity).toString(),
                              item.merchandise.price.currencyCode
                            )}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Separator />

                {/* Discount Code */}
                <div className="space-y-3">
                  <Label>Discount Code</Label>
                  {appliedDiscount?.valid ? (
                    <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center">
                        <Tag className="h-4 w-4 text-green-600 mr-2" />
                        <span className="text-sm font-medium text-green-800">
                          {appliedDiscount.title}
                        </span>
                      </div>
                      <Button
                        onClick={removeDiscount}
                        variant="ghost"
                        size="sm"
                        className="text-green-600 hover:text-green-800"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex space-x-2">
                      <Input
                        placeholder="Enter discount code"
                        value={discountCode}
                        onChange={(e) => setDiscountCode(e.target.value)}
                      />
                      <Button
                        onClick={validateDiscountCode}
                        disabled={isValidatingDiscount || !discountCode.trim()}
                        variant="outline"
                      >
                        {isValidatingDiscount ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          'Apply'
                        )}
                      </Button>
                    </div>
                  )}
                  {appliedDiscount && !appliedDiscount.valid && appliedDiscount.error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{appliedDiscount.error}</AlertDescription>
                    </Alert>
                  )}
                </div>

                <Separator />

                {/* Price Breakdown */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatPrice(subtotal.toString(), currencyCode)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>{formatPrice(shipping.toString(), currencyCode)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax</span>
                    <span>{formatPrice(tax.toString(), currencyCode)}</span>
                  </div>
                  {appliedDiscount?.valid && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-{formatPrice(discountAmount.toString(), currencyCode)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span>{formatPrice(total.toString(), currencyCode)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Security Badge */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-center space-x-2 text-sm text-muted-foreground">
                  <Lock className="h-4 w-4" />
                  <span>Secure 256-bit SSL encryption</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  <Suspense fallback={<div className="min-h-screen flex items-center justify-center">
    <div className="animate-pulse">
      <div className="h-10 bg-gray-200 rounded w-64 mb-4"></div>
      <div className="h-6 bg-gray-200 rounded w-96 animate-pulse"></div>
    </div>
  </div>}>
    <CheckoutPage />
  </Suspense>
}