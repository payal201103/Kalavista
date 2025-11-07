'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { 
  ArrowLeft, 
  Package, 
  CreditCard, 
  MapPin, 
  Calendar,
  Truck,
  CheckCircle,
  Clock,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { CustomerManager } from '@/lib/shopify/customers';
import { formatPrice } from '@/lib/shopify/products';
import { ShopifyCustomer, ShopifyOrder } from '@/types/shopify';

interface OrderDetailsClientProps {
  orderId: string;
}

export default function OrderDetailsClient({ orderId }: OrderDetailsClientProps) {
  const [customer, setCustomer] = useState<ShopifyCustomer | null>(null);
  const [order, setOrder] = useState<ShopifyOrder | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const customerManager = CustomerManager.getInstance();

  useEffect(() => {
    const loadOrderDetails = async () => {
      try {
        setIsLoading(true);

        // Get current customer
        const currentCustomer = await customerManager.getCurrentCustomer();
        if (!currentCustomer) {
          toast.error('Please log in to view your orders');
          router.push('/login');
          return;
        }

        setCustomer(currentCustomer);

        // Find the specific order
        const foundOrder = currentCustomer.orders.edges.find(
          ({ node }) => node.id === orderId
        );

        if (foundOrder) {
          setOrder(foundOrder.node);
        } else {
          toast.error('Order not found');
          router.push('/orders');
        }
      } catch (error) {
        console.error('Error loading order details:', error);
        toast.error('Failed to load order details');
        router.push('/orders');
      } finally {
        setIsLoading(false);
      }
    };

    loadOrderDetails();
  }, [orderId, customerManager, router]);

  const getOrderStatusInfo = (fulfillmentStatus: string, financialStatus: string) => {
    const combinedStatus = `${fulfillmentStatus || 'UNFULFILLED'}_${financialStatus || 'PENDING'}`;
    
    const statusMap = {
      'FULFILLED_PAID': {
        label: 'Delivered',
        badge: <Badge variant="default" className="bg-green-500">Delivered</Badge>,
        icon: <CheckCircle className="h-5 w-5 text-green-500" />,
        description: 'Your order has been delivered successfully.'
      },
      'FULFILLED_PENDING': {
        label: 'Shipped',
        badge: <Badge variant="secondary" className="bg-blue-500 text-white">Shipped</Badge>,
        icon: <Truck className="h-5 w-5 text-blue-500" />,
        description: 'Your order is on its way to you.'
      },
      'PARTIAL_PAID': {
        label: 'Partially Shipped',
        badge: <Badge variant="secondary" className="bg-yellow-500 text-white">Partially Shipped</Badge>,
        icon: <Package className="h-5 w-5 text-yellow-500" />,
        description: 'Some items from your order have been shipped.'
      },
      'UNFULFILLED_PAID': {
        label: 'Processing',
        badge: <Badge variant="secondary" className="bg-orange-500 text-white">Processing</Badge>,
        icon: <Clock className="h-5 w-5 text-orange-500" />,
        description: 'We are preparing your order for shipment.'
      },
      'UNFULFILLED_PENDING': {
        label: 'Pending',
        badge: <Badge variant="outline">Pending</Badge>,
        icon: <Clock className="h-5 w-5 text-gray-500" />,
        description: 'Your order is being processed.'
      }
    };

    return statusMap[combinedStatus as keyof typeof statusMap] || statusMap['UNFULFILLED_PENDING'];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 min-h-screen">
        <div className="animate-pulse">
          <div className="bg-gray-300 h-8 rounded mb-6 w-1/3"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-gray-300 h-64 rounded-lg"></div>
              <div className="bg-gray-300 h-48 rounded-lg"></div>
            </div>
            <div className="space-y-6">
              <div className="bg-gray-300 h-32 rounded-lg"></div>
              <div className="bg-gray-300 h-32 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!order || !customer) {
    return (
      <div className="container mx-auto px-4 py-8 min-h-screen">
        <Card className="max-w-md mx-auto">
          <CardContent className="p-8 text-center">
            <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Order Not Found</h2>
            <p className="text-gray-600 mb-4">
              We couldn't find the order you're looking for.
            </p>
            <Button asChild>
              <Link href="/orders">
                Back to Orders
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statusInfo = getOrderStatusInfo(
    order.fulfillmentStatus,
    order.financialStatus
  );

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button 
          variant="outline" 
          size="sm"
          asChild
        >
          <Link href="/orders">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Orders
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Order #{order.orderNumber}</h1>
          <p className="text-gray-600">
            Placed on {formatDate(order.processedAt)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Status */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {statusInfo.icon}
                  Order Status
                </CardTitle>
                {statusInfo.badge}
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">{statusInfo.description}</p>
              
              {/* Status Timeline */}
              <div className="mt-6">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="ml-2 text-sm text-gray-600">Order Placed</span>
                  </div>
                  <div className="h-px bg-gray-300 flex-1"></div>
                  <div className="flex items-center">
                    <div className={`h-5 w-5 rounded-full ${
                      order.financialStatus === 'PAID' ? 'bg-green-500' : 'bg-gray-300'
                    } flex items-center justify-center`}>
                      {order.financialStatus === 'PAID' && <CheckCircle className="h-3 w-3 text-white" />}
                    </div>
                    <span className="ml-2 text-sm text-gray-600">Payment Confirmed</span>
                  </div>
                  <div className="h-px bg-gray-300 flex-1"></div>
                  <div className="flex items-center">
                    <div className={`h-5 w-5 rounded-full ${
                      order.fulfillmentStatus === 'FULFILLED' ? 'bg-green-500' : 'bg-gray-300'
                    } flex items-center justify-center`}>
                      {order.fulfillmentStatus === 'FULFILLED' && <CheckCircle className="h-3 w-3 text-white" />}
                    </div>
                    <span className="ml-2 text-sm text-gray-600">Delivered</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Items ({order.lineItems.edges.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.lineItems.edges.map(({ node: item }) => (
                  <div key={item.variant?.id || item.title} className="flex items-start space-x-4 p-4 border rounded-lg">
                    {/* Product Image */}
                    <div className="relative w-16 h-16 flex-shrink-0 overflow-hidden rounded-md border">
                      {item.variant?.image ? (
                        <Image
                          src={item.variant.image.url}
                          alt={item.variant.image.altText || item.title}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                          <Package className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 truncate">
                        {item.title}
                      </h4>
                      {item.variant && (
                        <div className="mt-1 text-sm text-gray-600">
                          {item.variant.selectedOptions.map(option => (
                            <span key={option.name} className="mr-4">
                              {option.name}: {option.value}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm text-gray-600">
                          Quantity: {item.quantity}
                        </span>
                        <span className="font-medium">
                          {formatPrice(
                            (parseFloat(item.variant?.price.amount || item.originalTotalPrice.amount) * item.quantity).toFixed(2),
                            item.variant?.price.currencyCode || item.originalTotalPrice.currencyCode
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span>{formatPrice(order.subtotalPrice?.amount || '0')}</span>
                </div>
                
                {order.totalTax && parseFloat(order.totalTax.amount) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax</span>
                    <span>{formatPrice(order.totalTax.amount)}</span>
                  </div>
                )}
                
                {order.totalShippingPrice && parseFloat(order.totalShippingPrice.amount) > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping</span>
                    <span>{formatPrice(order.totalShippingPrice.amount)}</span>
                  </div>
                )}
                
                <Separator />
                
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>{formatPrice(order.totalPrice.amount)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Shipping Address */}
          {order.shippingAddress && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Shipping Address
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm space-y-1">
                  <div className="font-medium">
                    {order.shippingAddress.firstName} {order.shippingAddress.lastName}
                  </div>
                  <div>{order.shippingAddress.address1}</div>
                  {order.shippingAddress.address2 && (
                    <div>{order.shippingAddress.address2}</div>
                  )}
                  <div>
                    {order.shippingAddress.city}, {order.shippingAddress.province} {order.shippingAddress.zip}
                  </div>
                  <div>{order.shippingAddress.country}</div>
                  {order.shippingAddress.phone && (
                    <div className="mt-2 text-gray-600">
                      Phone: {order.shippingAddress.phone}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Order Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Need Help?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full" asChild>
                <Link href="/support">
                  Contact Support
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              
              {order.statusUrl && (
                <Button variant="outline" className="w-full" asChild>
                  <a href={order.statusUrl} target="_blank" rel="noopener noreferrer">
                    Track Package
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
