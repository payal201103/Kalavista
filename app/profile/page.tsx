'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, Mail, Phone, MapPin, Package, LogOut, Edit, ShoppingBag, Clock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { CustomerManager } from '@/lib/shopify/customers';
import { formatPrice } from '@/lib/shopify/products';
import { ShopifyCustomer } from '@/types/shopify';

export default function ProfilePage() {
  const [customer, setCustomer] = useState<ShopifyCustomer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editedData, setEditedData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address1: '',
    address2: '',
    city: '',
    province: '',
    zip: '',
    country: '',
  });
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

  useEffect(() => {
    if (customer) {
      setEditedData({
        firstName: customer.firstName || '',
        lastName: customer.lastName || '',
        email: customer.email || '',
        phone: customer.phone || '',
        address1: customer.defaultAddress?.address1 || '',
        address2: customer.defaultAddress?.address2 || '',
        city: customer.defaultAddress?.city || '',
        province: customer.defaultAddress?.province || '',
        zip: customer.defaultAddress?.zip || '',
        country: customer.defaultAddress?.country || '',
      });
    }
  }, [customer]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditedData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Update customer information
      await customerManager.updateCustomer({
        firstName: editedData.firstName,
        lastName: editedData.lastName,
        email: editedData.email,
        phone: editedData.phone,
      });

      // Update or create default address if address fields are provided
      if (editedData.address1 && editedData.city && editedData.country) {
        if (customer?.defaultAddress?.id) {
          // Update existing address
          await customerManager.updateAddress(customer.defaultAddress.id, {
            address1: editedData.address1,
            address2: editedData.address2,
            city: editedData.city,
            province: editedData.province,
            zip: editedData.zip,
            country: editedData.country,
            firstName: editedData.firstName,
            lastName: editedData.lastName,
            phone: editedData.phone,
          });
        } else {
          // Create new address and set as default
          await customerManager.createAddress({
            address1: editedData.address1,
            address2: editedData.address2,
            city: editedData.city,
            province: editedData.province,
            zip: editedData.zip,
            country: editedData.country,
            firstName: editedData.firstName,
            lastName: editedData.lastName,
            phone: editedData.phone,
          });
        }
      }

      // Reload customer data to reflect changes
      const updatedCustomer = await customerManager.getCurrentCustomer();
      if (updatedCustomer) {
        setCustomer(updatedCustomer);
      }

      toast.success('Profile updated successfully');
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await customerManager.signOut();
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
      return <Badge className="bg-green-600 hover:bg-green-700 text-white border-0">Delivered</Badge>;
    } else if (fulfillmentStatus === 'PARTIALLY_FULFILLED') {
      return <Badge className="bg-blue-600 hover:bg-blue-700 text-white border-0">Partially Shipped</Badge>;
    } else if (financialStatus === 'PAID') {
      return <Badge className="bg-amber-600 hover:bg-amber-700 text-white border-0">Processing</Badge>;
    } else {
      return <Badge variant="destructive">Pending</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="container mx-auto px-4 py-8 md:py-12">
          <div className="max-w-7xl mx-auto">
            <div className="animate-pulse space-y-8">
              <div className="h-10 bg-gray-200 rounded-lg w-64"></div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                <div className="lg:col-span-1">
                  <div className="h-96 bg-gray-200 rounded-2xl"></div>
                </div>
                <div className="lg:col-span-2 space-y-6">
                  <div className="h-32 bg-gray-200 rounded-2xl"></div>
                  <div className="h-96 bg-gray-200 rounded-2xl"></div>
                </div>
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-4xl font-bold text-[#B50141] mb-2">My Profile</h1>
              <p className="text-gray-600">Manage your account and view your orders</p>
            </div>
            <Button
              variant="outline"
              onClick={handleSignOut}
              className="border-2 hover:bg-red-50 hover:text-red-600 hover:border-red-600 transition-all"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Profile Info Card */}
            <div className="lg:col-span-1">
              <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                <CardHeader className="text-center bg-[#323232] text-white pb-6">
                  <Avatar className="w-28 h-28 mx-auto mb-4 border-4 border-white shadow-xl">
                    <AvatarFallback className="text-3xl bg-white text-[#323232] font-bold">
                      {(editedData.firstName?.[0] || customer.firstName?.[0] || '?')}{(editedData.lastName?.[0] || customer.lastName?.[0] || '?')}
                    </AvatarFallback>
                  </Avatar>
                  <CardTitle className="text-2xl font-bold">{customer.displayName}</CardTitle>
                  <p className="text-pink-100 text-sm mt-2">
                    Member since {new Date(customer.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  </p>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  <div className="space-y-4">
                    {isEditing ? (
                      <>
                        <div className="space-y-3">
                          <Input
                            name="firstName"
                            value={editedData.firstName}
                            onChange={handleInputChange}
                            placeholder="First Name"
                          />
                          <Input
                            name="lastName"
                            value={editedData.lastName}
                            onChange={handleInputChange}
                            placeholder="Last Name"
                          />
                          <Input
                            name="email"
                            value={editedData.email}
                            onChange={handleInputChange}
                            placeholder="Email"
                            type="email"
                          />
                          <Input
                            name="phone"
                            value={editedData.phone}
                            onChange={handleInputChange}
                            placeholder="Phone"
                            type="tel"
                          />
                        </div>
                        <Separator />
                        <div className="space-y-3">
                          <p className="text-sm font-semibold text-gray-700">Address</p>
                          <Input
                            name="address1"
                            value={editedData.address1}
                            onChange={handleInputChange}
                            placeholder="Address Line 1"
                          />
                          <Input
                            name="address2"
                            value={editedData.address2}
                            onChange={handleInputChange}
                            placeholder="Address Line 2 (Optional)"
                          />
                          <Input
                            name="city"
                            value={editedData.city}
                            onChange={handleInputChange}
                            placeholder="City"
                          />
                          <Input
                            name="province"
                            value={editedData.province}
                            onChange={handleInputChange}
                            placeholder="State/Province"
                          />
                          <Input
                            name="zip"
                            value={editedData.zip}
                            onChange={handleInputChange}
                            placeholder="ZIP/Postal Code"
                          />
                          <Input
                            name="country"
                            value={editedData.country}
                            onChange={handleInputChange}
                            placeholder="Country"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#323232]/10 flex items-center justify-center">
                            <Mail className="h-5 w-5 text-[#323232]" />
                          </div>
                          <span className="text-sm text-gray-700 break-all">{customer.email}</span>
                        </div>
                        {customer.phone && (
                          <div className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#323232]/10 flex items-center justify-center">
                              <Phone className="h-5 w-5 text-[#323232]" />
                            </div>
                            <span className="text-sm text-gray-700">{customer.phone}</span>
                          </div>
                        )}
                        {customer.defaultAddress && (
                          <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#323232]/10 flex items-center justify-center mt-0.5">
                              <MapPin className="h-5 w-5 text-[#323232]" />
                            </div>
                            <div className="text-sm text-gray-700 flex-1">
                              <p className="font-medium mb-1">Address</p>
                              <p>{customer.defaultAddress.address1}</p>
                              {customer.defaultAddress.address2 && <p>{customer.defaultAddress.address2}</p>}
                              <p>
                                {customer.defaultAddress.city}, {customer.defaultAddress.province} {customer.defaultAddress.zip}
                              </p>
                              <p className="text-gray-600">{customer.defaultAddress.country}</p>
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  <Separator />

                  {isEditing ? (
                    <div className="flex space-x-4">
                      <Button 
                        variant="outline" 
                        className="w-full border-2 hover:bg-gray-50 transition-all" 
                        onClick={() => {
                          setIsEditing(false);
                          // Reset to original values
                          if (customer) {
                            setEditedData({
                              firstName: customer.firstName || '',
                              lastName: customer.lastName || '',
                              email: customer.email || '',
                              phone: customer.phone || '',
                              address1: customer.defaultAddress?.address1 || '',
                              address2: customer.defaultAddress?.address2 || '',
                              city: customer.defaultAddress?.city || '',
                              province: customer.defaultAddress?.province || '',
                              zip: customer.defaultAddress?.zip || '',
                              country: customer.defaultAddress?.country || '',
                            });
                          }
                        }}
                        disabled={isSaving}
                      >
                        Cancel
                      </Button>
                      <Button 
                        className="w-full bg-[#323232]" 
                        onClick={handleSave}
                        disabled={isSaving}
                      >
                        {isSaving ? 'Saving...' : 'Save'}
                      </Button>
                    </div>
                  ) : (
                    <Button variant="outline" className="w-full border-2 hover:bg-gray-50 transition-all" onClick={() => setIsEditing(true)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit Profile
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Orders Section */}
            <div className="lg:col-span-2 space-y-6">
              {/* Order Statistics */}
              <div className="grid grid-cols-3 gap-4">
                <Card className="border-0 shadow-lg rounded-2xl overflow-hidden hover:shadow-xl transition-shadow">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-[#323232]/10 flex items-center justify-center mx-auto mb-3">
                      <ShoppingBag className="h-6 w-6 text-[#323232]" />
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{customer.orders.edges.length}</div>
                    <div className="text-sm text-gray-600 mt-1">Total Orders</div>
                  </CardContent>
                </Card>
                <Card className="border-0 shadow-lg rounded-2xl overflow-hidden hover:shadow-xl transition-shadow">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-[#323232]/10 flex items-center justify-center mx-auto mb-3">
                      <Clock className="h-6 w-6 text-[#323232]" />
                    </div>
                    <div className="text-3xl font-bold text-gray-900">{undeliveredOrders.length}</div>
                    <div className="text-sm text-gray-600 mt-1">In Progress</div>
                  </CardContent>
                </Card>
                <Card className="border-0 shadow-lg rounded-2xl overflow-hidden hover:shadow-xl transition-shadow">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 rounded-full bg-[#323232]/10 flex items-center justify-center mx-auto mb-3">
                      <CheckCircle className="h-6 w-6 text-[#323232]" />
                    </div>
                    <div className="text-3xl font-bold text-gray-900">
                      {customer.orders.edges.filter(({ node }) => node.fulfillmentStatus === 'FULFILLED').length}
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Delivered</div>
                  </CardContent>
                </Card>
              </div>

              {/* Undelivered Orders Alert */}
              {undeliveredOrders.length > 0 && (
                <Card className="border-0 shadow-lg rounded-2xl overflow-hidden bg-gradient-to-br from-orange-50 to-amber-50 border-l-4 border-l-orange-500">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-orange-900 flex items-center">
                      <Clock className="mr-2 h-5 w-5" />
                      Orders in Progress
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-orange-800 mb-4">
                      You have {undeliveredOrders.length} order{undeliveredOrders.length !== 1 ? 's' : ''} currently being processed or shipped.
                    </p>
                    <Button variant="outline" asChild className="border-2 border-orange-600 text-orange-600 hover:bg-orange-600 hover:text-white transition-all">
                      <Link href="/orders?filter=pending">
                        View Pending Orders
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )}

              {/* Recent Orders */}
              <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                <CardHeader className="flex flex-row items-center justify-between pb-4">
                  <CardTitle className="text-2xl font-bold">Recent Orders</CardTitle>
                  <Button variant="outline" size="sm" asChild className="border-2 hover:bg-gray-50 transition-all">
                    <Link href="/orders">
                      <Package className="mr-2 h-4 w-4" />
                      View All
                    </Link>
                  </Button>
                </CardHeader>
                <CardContent>
                  {recentOrders.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                        <Package className="h-10 w-10 text-gray-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No orders yet</h3>
                      <p className="text-gray-600 mb-6">Start shopping to see your orders here</p>
                      <Button asChild className="bg-[#323232]">
                        <Link href="/">Start Shopping</Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {recentOrders.map(({ node: order }) => (
                        <div key={order.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-5 border-2 rounded-xl hover:border-gray-300 hover:shadow-md transition-all bg-white">
                          <div className="flex-1 mb-4 sm:mb-0">
                            <div className="flex items-center flex-wrap gap-2 mb-2">
                              <span className="font-semibold text-gray-900 text-lg">Order #{order.orderNumber}</span>
                              {getOrderStatusBadge(order.fulfillmentStatus, order.financialStatus)}
                            </div>
                            <p className="text-sm text-gray-600">
                              {new Date(order.processedAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                              })} • {order.lineItems.edges.length} {order.lineItems.edges.length === 1 ? 'item' : 'items'}
                            </p>
                          </div>
                          <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3">
                            <p className="text-xl font-bold text-gray-900">
                              {formatPrice(order.totalPrice.amount, order.totalPrice.currencyCode)}
                            </p>
                            <Button variant="ghost" size="sm" asChild className="text-[#B50141] hover:text-[#8B0131] hover:bg-pink-50">
                              <Link href={`/orders/${order.id}`}>View Details →</Link>
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}