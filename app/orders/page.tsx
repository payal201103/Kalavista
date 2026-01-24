'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Package, ArrowLeft, Search, Filter, Calendar, CreditCard, Truck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { CustomerManager } from '@/lib/shopify/customers';
import { formatPrice } from '@/lib/shopify/products';
import { ShopifyCustomer } from '@/types/shopify';

function OrdersContent() {
  const [customer, setCustomer] = useState<ShopifyCustomer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const router = useRouter();
  const searchParams = useSearchParams();
  const customerManager = CustomerManager.getInstance();

  useEffect(() => {
    const loadCustomer = async () => {
      try {
        if (!customerManager.isSignedIn()) {
          router.push('/login');
          return;
        }

        const currentCustomer = await customerManager.getCurrentCustomer();
        if (!currentCustomer) {
          router.push('/login');
          return;
        }

        setCustomer(currentCustomer);

        // Check for filter from URL params
        const filter = searchParams.get('filter');
        if (filter === 'pending') {
          setStatusFilter('pending');
        }
      } catch (error) {
        console.error('Error loading customer:', error);
        toast.error('Failed to load orders');
        router.push('/login');
      } finally {
        setIsLoading(false);
      }
    };

    loadCustomer();
  }, [router, searchParams]);

  const getOrderStatusBadge = (fulfillmentStatus: string, financialStatus: string) => {
    if (fulfillmentStatus === 'FULFILLED') {
      return <Badge variant="default" className="bg-green-500">Delivered</Badge>;
    } else if (fulfillmentStatus === 'PARTIALLY_FULFILLED') {
      return <Badge variant="secondary">Partially Shipped</Badge>;
    } else if (financialStatus === 'PAID') {
      return <Badge variant="outline">Processing</Badge>;
    } else if (financialStatus === 'PENDING') {
      return <Badge variant="destructive">Payment Pending</Badge>;
    } else {
      return <Badge variant="secondary">{financialStatus}</Badge>;
    }
  };

  const getStatusIcon = (fulfillmentStatus: string, financialStatus: string) => {
    if (fulfillmentStatus === 'FULFILLED') {
      return <Package className="h-4 w-4 text-green-500" />;
    } else if (fulfillmentStatus === 'PARTIALLY_FULFILLED') {
      return <Truck className="h-4 w-4 text-blue-500" />;
    } else if (financialStatus === 'PAID') {
      return <CreditCard className="h-4 w-4 text-orange-500" />;
    } else {
      return <Calendar className="h-4 w-4 text-gray-500" />;
    }
  };

  const filteredOrders = customer?.orders.edges.filter(({ node: order }) => {
    const matchesSearch = searchTerm === '' ||
      order.orderNumber.toString().includes(searchTerm) ||
      order.lineItems.edges.some(({ node: item }) =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase())
      );

    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'pending' && order.fulfillmentStatus !== 'FULFILLED') ||
      (statusFilter === 'delivered' && order.fulfillmentStatus === 'FULFILLED') ||
      (statusFilter === 'processing' && order.financialStatus === 'PAID' && order.fulfillmentStatus === 'UNFULFILLED');

    return matchesSearch && matchesStatus;
  }) || [];

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-48 mb-8"></div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!customer) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/profile">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold">My Orders</h1>
              <p className="text-muted-foreground">
                {customer.orders.edges.length} total orders
              </p>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by order number or product name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Orders</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Package className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-xl font-semibold mb-2">No orders found</h2>
              <p className="text-muted-foreground mb-6">
                {searchTerm || statusFilter !== 'all'
                  ? "Try adjusting your search or filter criteria."
                  : "You haven't placed any orders yet."
                }
              </p>
              {!searchTerm && statusFilter === 'all' && (
                <Button asChild>
                  <Link href="/shop">Start Shopping</Link>
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map(({ node: order }) => (
              <Card key={order.id} className="overflow-hidden">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(order.fulfillmentStatus, order.financialStatus)}
                      <div>
                        <CardTitle className="text-lg">Order Id #{order?.id.split("/")[4]?.split("?")[0] || order?.orderNumber}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          Placed on {new Date(order.processedAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      {getOrderStatusBadge(order.fulfillmentStatus, order.financialStatus)}
                      <p className="text-lg font-semibold mt-1">
                        {formatPrice(order.totalPrice.amount, order.totalPrice.currencyCode)}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {/* Order Items */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                    {order.lineItems.edges.slice(0, 3).map(({ node: item }) => (
                      <div key={item.title} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                        {item.variant?.product?.images.edges[0] ? (
                          <div className="relative w-12 h-12 flex-shrink-0 overflow-hidden rounded border">
                            <Image
                              src={item.variant.product.images.edges[0].node.url}
                              alt={item.variant.product.images.edges[0].node.altText || item.title}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                        ) : (
                          <div className="w-12 h-12 bg-gray-200 rounded border flex items-center justify-center">
                            <Package className="h-4 w-4 text-gray-400" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{item.title}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                          <p className="text-xs font-medium">
                            {formatPrice(item.discountedTotalPrice.amount, item.discountedTotalPrice.currencyCode)}
                          </p>
                        </div>
                      </div>
                    ))}
                    {order.lineItems.edges.length > 3 && (
                      <div className="flex items-center justify-center p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-muted-foreground">
                          +{order.lineItems.edges.length - 3} more items
                        </p>
                      </div>
                    )}
                  </div>

                  <Separator className="my-4" />

                  {/* Order Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="font-medium mb-1">Payment Status</p>
                      <p className="text-muted-foreground capitalize">
                        {order?.financialStatus?.toLowerCase().replace('_', ' ')}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium mb-1">Fulfillment</p>
                      <p className="text-muted-foreground capitalize">
                        {order.fulfillmentStatus.toLowerCase().replace('_', ' ')}
                      </p>
                    </div>
                    <div>
                      <p className="font-medium mb-1">Items</p>
                      <p className="text-muted-foreground">
                        {order.lineItems.edges.length} item{order.lineItems.edges.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>

                  {/* Order Actions */}
                  <div className="flex items-center justify-between mt-4 pt-4 border-t">
                    <div className="text-sm text-muted-foreground">
                      {order.fulfillmentStatus !== 'FULFILLED' && (
                        <span className="text-orange-600 font-medium">
                          ⏱️ Order is being processed
                        </span>
                      )}
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" asChild>
                        <a href={order.statusUrl} target="_blank" rel="noopener noreferrer">
                          Track Order
                        </a>
                      </Button>
                      {order.fulfillmentStatus !== 'FULFILLED' && (
                        <Button variant="ghost" size="sm" asChild>
                          <Link href="/support">
                            Need Help?
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-48 mb-8"></div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    }>
      <OrdersContent />
    </Suspense>
  );
}
