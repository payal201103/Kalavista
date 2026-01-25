'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CheckCircle, Package, Truck, Mail, ArrowLeft, ExternalLink, MapPin, Phone, User } from 'lucide-react';
import Image from 'next/image';
import DownloadReceiptButton from '@/components/DownloadReceiptButton';
import { OrderSuccessSkeleton } from '@/components/OrderSuccessSkeleton';

interface Order {
  id: string;
  name: string; // This is the order number like "DX1262"
  email: string;
  createdAt: string;
  totalPrice: { amount: string; currencyCode: string };
  totalTax: { amount: string; currencyCode: string };
  totalDiscounts: { amount: string; currencyCode: string };
  shippingAddress: {
    firstName: string;
    lastName: string;
    address1: string;
    address2?: string;
    city: string;
    provinceCode: string;
    countryCodeV2: string;
    zip: string;
    phone?: string;
    company?: string;
  };
  billingAddress: {
    firstName: string;
    lastName: string;
    address1: string;
    address2?: string;
    city: string;
    provinceCode: string;
    countryCodeV2: string;
    zip: string;
    phone?: string;
    company?: string;
  };
  lineItems: Array<{
    id: string;
    title: string;
    quantity: number;
    variant: {
      id: string;
      title: string;
      price: string;
      image?: { url: string; altText?: string };
      product: { id: string; title: string; handle: string };
    };
    originalUnitPriceSet: {
      shopMoney: {
        amount: string;
        currencyCode: string;
      };
    };
  }>;
  currencyCode: string;
  fulfillmentStatus: string;
  financialStatus: string;
  statusUrl?: string;
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const formatPrice = (amount: string, currencyCode: string = 'INR') => {
  const numericAmount = parseFloat(amount);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currencyCode,
  }).format(numericAmount);
};

function CheckoutSuccessPage() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) {
      setError('Order ID not found');
      setIsLoading(false);
      return;
    }

    // Fetch real order data from API using numeric order ID
    const fetchOrderData = async () => {
      try {
        // First, check if order data is in sessionStorage (from order creation)
        const storedOrderData = typeof window !== 'undefined' 
          ? sessionStorage.getItem(`order-${orderId}`)
          : null;

        if (storedOrderData) {
          try {
            const orderData = JSON.parse(storedOrderData);
            // Transform the stored order data to match our interface
            const transformedOrder: Order = {
              id: orderData.id,
              name: orderData.name,
              email: orderData.email,
              createdAt: orderData.createdAt,
              totalPrice: orderData.totalPrice,
              totalTax: orderData.totalTax,
              totalDiscounts: orderData.totalDiscounts,
              shippingAddress: orderData.shippingAddress,
              billingAddress: orderData.billingAddress,
              lineItems: orderData.lineItems.map((item: any) => ({
                id: item.id,
                title: item.title,
                quantity: item.quantity,
                variant: {
                  id: item.variant.id,
                  title: item.variant.title,
                  price: item.variant.price,
                  image: item.variant.image || undefined,
                  product: item.variant.product || { 
                    id: item.variant.id, 
                    title: item.title, 
                    handle: item.title.toLowerCase().replace(/\s+/g, '-') 
                  }
                },
                originalUnitPriceSet: item.originalUnitPriceSet
              })),
              currencyCode: orderData.currencyCode,
              fulfillmentStatus: orderData.fulfillmentStatus,
              financialStatus: orderData.financialStatus || 'PAID'
            };
            
            setOrder(transformedOrder);
            setIsLoading(false);
            // Clean up sessionStorage after using it
            sessionStorage.removeItem(`order-${orderId}`);
            return;
          } catch (parseError) {
            console.error('Error parsing stored order data:', parseError);
            // Fall through to API fetch
          }
        }

        // If not in sessionStorage, fetch from API
        // Get customer access token from localStorage
        let customerAccessToken: string | null = null;
        if (typeof window !== 'undefined') {
          try {
            customerAccessToken = localStorage.getItem('shopify-customer-token');
          } catch (error) {
            
            console.warn('Failed to get customer token from localStorage:', error);
          }
        }

        if (!customerAccessToken) {
          setError('Please log in to view your order details');
          setIsLoading(false);
          return;
        }

        // Get order key from URL if available
        const orderKey = searchParams.get('key') || '';
        
        const url = `/api/order/${orderId}${orderKey ? `?key=${orderKey}` : ''}`;
        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${customerAccessToken}`,
          },
        });
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || `HTTP ${response.status}`);
        }
        
        const orderData = await response.json();
        
        // Transform the API response to match our interface
        const transformedOrder: Order = {
          id: orderData.id,
          name: orderData.name,
          email: orderData.email,
          createdAt: orderData.createdAt,
          totalPrice: orderData.totalPrice,
          totalTax: orderData.totalTax,
          totalDiscounts: orderData.totalDiscounts,
          shippingAddress: orderData.shippingAddress,
          billingAddress: orderData.billingAddress,
          lineItems: orderData.lineItems.map((item: any) => ({
            id: item.id,
            title: item.title,
            quantity: item.quantity,
            variant: {
              id: item.variant.id,
              title: item.variant.title,
              price: item.variant.price,
              image: item.variant.image || undefined,
              product: item.variant.product || { 
                id: item.variant.id, 
                title: item.title, 
                handle: item.title.toLowerCase().replace(/\s+/g, '-') 
              }
            },
            originalUnitPriceSet: item.originalUnitPriceSet
          })),
          currencyCode: orderData.currencyCode,
          fulfillmentStatus: orderData.fulfillmentStatus,
          financialStatus: orderData.financialStatus || 'PAID',
          statusUrl: orderData.statusUrl
        };
        
        setOrder(transformedOrder);
        setIsLoading(false);
      } catch (error) {
        console.error('Error fetching order data:', error);
        setError(error instanceof Error ? error.message : 'Failed to fetch order data');
        setIsLoading(false);
      }
    };

    fetchOrderData();
  }, [orderId, searchParams]);

  if (isLoading) {
    return <OrderSuccessSkeleton />;
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-red-500 mb-4">
                <ExternalLink className="h-8 w-8 mx-auto" />
              </div>
              <p className="text-gray-600 mb-4">{error || 'Order not found'}</p>
              <Link href="/">
                <Button>Return to Home</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const subtotal = parseFloat(order.totalPrice.amount) - parseFloat(order.totalTax.amount);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <div className="rounded-full bg-green-100 p-4">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-[#433939] font-cardo mb-4">
            Thank you for your order!
          </h1>
          <p className="ttext-[#433939] mb-6 text-lg font-jost">
            Your order has been confirmed and will be shipped soon.
          </p>
          <div className="flex items-center justify-center space-x-4 text-sm">
            <Badge variant="outline" className="px-4 py-2 text-base text-[#433939] font-jost">
              Order {order.name}
            </Badge>
            <span className="text-[#433939]">•</span>
            <span className="text-[#433939] flex items-center font-jost">
              <Mail className="h-4 w-4 mr-1" />
              Confirmation sent to {order.email}
            </span>
          </div>
          <p className="text-sm text-gray-500 font-jost mt-2">
            {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Items */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Package className="h-5 w-5" />
                  <span className='text-[#433939] font-figtree'>Order Items</span>
                  <Badge variant="secondary" className="ml-auto">
                    {order.lineItems.length} item{order.lineItems.length !== 1 ? 's' : ''}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.lineItems.map((item, index) => (
                    <div
                      key={typeof item === 'object' && item !== null && 'id' in item && item.id
                        ? item.id
                        : typeof item === 'object' && item !== null && 'variant' in item && item.variant && item.variant.id
                          ? item.variant.id
                          : typeof item === 'object' && item !== null && 'title' in item && item.title
                            ? item.title + '-' + index
                            : index}
                      className="flex items-center space-x-4 p-4 border rounded-lg"
                    >
                      <div className="relative w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        {item.variant.image ? (
                          <Image
                            src={item.variant.image.url}
                            alt={item.variant.image.altText || item.title}
                            fill
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                            <Package className="h-8 w-8 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-900 truncate">{item.title}</h4>
                        <p className="text-sm text-gray-600">
                          {item.variant.title !== 'Default Title' && (
                            <span className="capitalize font-jost text-[#433939]">{item.variant.title}</span>
                          )}
                        </p>
                        <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-[#433939] text-lg">
                          {formatPrice(
                            (parseFloat(item.originalUnitPriceSet.shopMoney.amount) * item.quantity).toString(),
                            order.currencyCode
                          )}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatPrice(item.originalUnitPriceSet.shopMoney.amount, order.currencyCode)} each
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Shipping Address */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center text-[#433939] space-x-2">
                  <Truck className="h-5 w-5" />
                  <span className='font-figtree text-[#433939]'>Shipping Address</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start space-x-3">
                  <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="font-medium font-jost text-[#433939]">
                      {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                    </p>
                    {order.shippingAddress.company && (
                      <p className="text-gray-600">{order.shippingAddress.company}</p>
                    )}
                    <p className="text-gray-600 font-jost">
                      {order.shippingAddress.address1}
                      {order.shippingAddress.address2 && `, ${order.shippingAddress.address2}`}
                    </p>
                    <p className="text-gray-600 font-jost">
                      {order.shippingAddress.city}, {order.shippingAddress.provinceCode} {order.shippingAddress.zip}
                    </p>
                    <p className="text-gray-600 font-jost">{order.shippingAddress.countryCodeV2}</p>
                    {order.shippingAddress.phone && (
                      <p className="text-gray-600 flex items-center mt-1">
                        <Phone className="h-4 w-4 mr-1" />
                        {order.shippingAddress.phone}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1 sticky top-8">
            <Card>
              <CardHeader>
                <CardTitle className='font-figtree text-[#433939]'>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600 font-jost">Subtotal</span>
                    <span>{formatPrice(subtotal.toString(), order.currencyCode)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 font-jost">Shipping</span>
                    <span className="text-green-600 font-jost">Free</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 font-jost">Tax</span>
                    <span>{formatPrice(order.totalTax.amount, order.currencyCode)}</span>
                  </div>
                  {parseFloat(order.totalDiscounts.amount) > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span className='font-jost text-[#433939]'>Discount</span>
                      <span>-{formatPrice(order.totalDiscounts.amount, order.currencyCode)}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between text-lg font-semibold">
                    <span className='font-jost'>Total</span>
                    <span>{formatPrice(order.totalPrice.amount, order.currencyCode)}</span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 font-jost">Payment Status</span>
                    <Badge variant="default" className="bg-green-100 text-green-800">
                      {order.financialStatus}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 font-jost">Fulfillment Status</span>
                    <Badge variant="outline">
                      {order.fulfillmentStatus}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Next Steps */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-lg">What's Next?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="rounded-full bg-blue-100 p-2 mt-0.5">
                    <Mail className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Email Confirmation</p>
                    <p className="text-xs text-gray-600">You'll receive an order confirmation email shortly</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="rounded-full bg-orange-100 p-2 mt-0.5">
                    <Package className="h-4 w-4 text-orange-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Order Processing</p>
                    <p className="text-xs text-gray-600">We'll prepare your items for shipping</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="rounded-full bg-green-100 p-2 mt-0.5">
                    <Truck className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Shipping Updates</p>
                    <p className="text-xs text-gray-600">Track your package once it ships</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12 mb-8">
          <Link href="/">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Continue Shopping
            </Button>
          </Link>
          <Link href="/orders">
            <Button size="lg" className="w-full sm:w-auto">
              View Order History
            </Button>
          </Link>
          {order && (
            <DownloadReceiptButton
              orderId={orderId || ''}
              orderName={order.name}
              orderKey={searchParams.get('key') || undefined}
              statusUrl={order.statusUrl}
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
            />
          )}
        </div>

        {/* Help Section */}
        <div className="bg-white rounded-lg p-6 text-center border">
          <h3 className="font-semibold text-lg mb-2">Need Help?</h3>
          <p className="text-gray-600 mb-4">
            Our customer service team is here to help with any questions about your order.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/contact">
              <Button variant="outline" size="sm">
                Contact Support
              </Button>
            </Link>
            <Link href="/orders">
              <Button variant="outline" size="sm">
                Track Your Order
              </Button>
            </Link>
            <Link href="/faqs">
              <Button variant="outline" size="sm">
                FAQ
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your order details...</p>
        </div>
      </div>
    }>
      <CheckoutSuccessPage />
    </Suspense>
  );
}