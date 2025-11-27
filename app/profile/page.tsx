'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, Mail, Phone, MapPin, Package, LogOut, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { CustomerManager } from '@/lib/shopify/customers';
import { formatPrice } from '@/lib/shopify/products';
import { ShopifyCustomer } from '@/types/shopify';

export default function ProfilePage() {
  const [customer, setCustomer] = useState<ShopifyCustomer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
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
      } catch (error) {
        console.error('Error loading customer:', error);
        toast.error('Failed to load profile');
        router.push('/login');
      } finally {
        setIsLoading(false);
      }
    };

    loadCustomer();
  }, [router]);

  const handleSignOut = async () => {
    try {
      await customerManager.signOut();

      // Dispatch custom event to notify navbar about logout
      window.dispatchEvent(new Event('user-logged-out'));

      toast.success('Signed out successfully');
      router.push('/');
    } catch (error) {
      console.error('Error signing out:', error);
      toast.error('Failed to sign out');
    }
  };

  const getOrderStatusBadge = (fulfillmentStatus: string, financialStatus: string) => {
    if (fulfillmentStatus === 'FULFILLED') {
      return <Badge variant="default" className="bg-green-500">Delivered</Badge>;
    } else if (fulfillmentStatus === 'PARTIALLY_FULFILLED') {
      return <Badge variant="secondary">Partially Shipped</Badge>;
    } else if (financialStatus === 'PAID') {
      return <Badge variant="outline">Processing</Badge>;
    } else {
      return <Badge variant="destructive">Pending</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-48 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-1">
                <div className="h-64 bg-gray-200 rounded"></div>
              </div>
              <div className="lg:col-span-2">
                <div className="h-64 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!customer) {
    return null;
  }

  const recentOrders = customer.orders.edges.slice(0, 3);
  const undeliveredOrders = customer.orders.edges.filter(
    ({ node: order }) => order.fulfillmentStatus !== 'FULFILLED'
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">My Profile</h1>
          <Button variant="outline" onClick={handleSignOut}>
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Info */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader className="text-center">
                <Avatar className="w-24 h-24 mx-auto mb-4">
                  <AvatarFallback className="text-2xl">
                    {customer.firstName?.[0]}{customer.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <CardTitle className="text-xl">{customer.displayName}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Member since {new Date(customer.createdAt).toLocaleDateString()}
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{customer.email}</span>
                </div>

                {customer.phone && (
                  <div className="flex items-center space-x-3">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{customer.phone}</span>
                  </div>
                )}

                {customer.defaultAddress && (
                  <div className="flex items-start space-x-3">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div className="text-sm">
                      <p>{customer.defaultAddress.address1}</p>
                      {customer.defaultAddress.address2 && (
                        <p>{customer.defaultAddress.address2}</p>
                      )}
                      <p>
                        {customer.defaultAddress.city}, {customer.defaultAddress.province} {customer.defaultAddress.zip}
                      </p>
                      <p>{customer.defaultAddress.country}</p>
                    </div>
                  </div>
                )}

                <Separator />

                <Button variant="outline" className="w-full">
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Profile
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Orders Overview */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Statistics */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold">{customer.orders.edges.length}</div>
                  <div className="text-sm text-muted-foreground">Total Orders</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold">{undeliveredOrders.length}</div>
                  <div className="text-sm text-muted-foreground">Pending Orders</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold">
                    {customer.orders.edges.filter(({ node }) => node.fulfillmentStatus === 'FULFILLED').length}
                  </div>
                  <div className="text-sm text-muted-foreground">Delivered</div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Orders */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent Orders</CardTitle>
                <Button variant="outline" size="sm" asChild>
                  <Link href="/orders">
                    <Package className="mr-2 h-4 w-4" />
                    View All Orders
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                {recentOrders.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No orders yet</p>
                    <Button asChild className="mt-4">
                      <Link href="/">Start Shopping</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentOrders.map(({ node: order }) => (
                      <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <span className="font-medium">Order #{order.orderNumber}</span>
                            {getOrderStatusBadge(order.fulfillmentStatus, order.financialStatus)}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {new Date(order.processedAt).toLocaleDateString()} • {order.lineItems.edges.length} items
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">
                            {formatPrice(order.totalPrice.amount, order.totalPrice.currencyCode)}
                          </p>
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/orders/${order.id}`}>View Details</Link>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Undelivered Orders Alert */}
            {undeliveredOrders.length > 0 && (
              <Card className="border-orange-200 bg-orange-50">
                <CardHeader>
                  <CardTitle className="text-orange-800">Orders in Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-orange-700 mb-4">
                    You have {undeliveredOrders.length} order(s) that haven't been delivered yet.
                  </p>
                  <Button variant="outline" asChild>
                    <Link href="/orders?filter=pending">
                      View Pending Orders
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}