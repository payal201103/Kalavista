'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, Mail, Phone, MapPin, Package, LogOut, Edit, ShoppingBag, Clock, CheckCircle, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { CustomerManager } from '@/lib/shopify/customers';
import { formatPrice } from '@/lib/shopify/products';
import { ShopifyCustomer } from '@/types/shopify';

// Validation function
const validateAddress = (data: any) => {
  const errors: Record<string, string> = {};

  // First Name validation
  if (!data.firstName || data.firstName.trim() === '') {
    errors.firstName = 'First name is required';
  } else if (data.firstName.trim().length < 2) {
    errors.firstName = 'First name must be at least 2 characters';
  }

  // Last Name validation
  if (!data.lastName || data.lastName.trim() === '') {
    errors.lastName = 'Last name is required';
  } else if (data.lastName.trim().length < 2) {
    errors.lastName = 'Last name must be at least 2 characters';
  }

  // Address Line 1 validation
  if (!data.address || data.address.trim() === '') {
    errors.address = 'Address is required';
  } else if (data.address.trim().length < 5) {
    errors.address = 'Address must be at least 5 characters';
  }

  // City validation
  if (!data.city || data.city.trim() === '') {
    errors.city = 'City is required';
  } else if (data.city.trim().length < 2) {
    errors.city = 'City must be at least 2 characters';
  }

  // Province/State validation
  if (!data.province || data.province.trim() === '') {
    errors.province = 'State/Province is required';
  }

  // Postal Code validation
  if (!data.zip || data.zip.trim() === '') {
    errors.zip = 'Postal code is required';
  } else if (!/^[A-Za-z0-9\s-]{3,10}$/.test(data.zip)) {
    errors.zip = 'Invalid postal code format';
  }

  // Country validation
  if (!data.country || data.country.trim() === '') {
    errors.country = 'Country is required';
  }

  if (data.phone && data.phone.trim() !== '') {
    const cleanPhone = data.phone.replace(/[\s\-\(\)]/g, '');
    if (!/^\+?[0-9]{10,15}$/.test(cleanPhone)) {
      errors.phone = 'Invalid phone number format';
    }
  }

  return errors;
};

export default function ProfilePage() {
  const [customer, setCustomer] = useState<ShopifyCustomer | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'orders' | 'address'>('orders');
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [editedData, setEditedData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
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
        address: customer.defaultAddress?.address1 || '',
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
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSave = async () => {
    // Validate the form
    const validationErrors = validateAddress(editedData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error('Please fix the errors before saving');
      return;
    }

    setErrors({});
    setIsSaving(true);

    try {
      await customerManager.updateCustomer({
        firstName: editedData.firstName,
        lastName: editedData.lastName,
        email: editedData.email,
        phone: editedData.phone,
      });

      if (editedData.address && editedData.city && editedData.country) {
        if (customer?.defaultAddress?.id) {
          await customerManager.updateAddress(customer.defaultAddress.id, {
            address1: editedData.address,
            city: editedData.city,
            province: editedData.province,
            zip: editedData.zip,
            country: editedData.country,
            firstName: editedData.firstName,
            lastName: editedData.lastName,
            phone: editedData.phone,
          });
        } else {
          await customerManager.createAddress({
            address1: editedData.address,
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
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-10 bg-gray-200 rounded w-64"></div>
            <div className="h-96 bg-gray-200 rounded-2xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!customer) {
    return null;
  }

  const allOrders = customer.orders.edges;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className='bg-white shadow-sm'>
        <div className='container mx-auto px-4'>
          <div className="flex items-center justify-between">
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab('orders')}
                className={`flex-1 px-6 py-4 text-center font-semibold font-bangers text-xl transition-all ${activeTab === 'orders'
                  ? 'text-[#323232] border-b-2 border-[#323232] '
                  : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                ORDERS
              </button>
              <button
                onClick={() => setActiveTab('address')}
                className={`flex-1 px-6 py-4 text-center font-semibold font-bangers text-xl transition-all ${activeTab === 'address'
                  ? 'text-[#323232] border-b-2 border-[#323232] '
                  : 'text-gray-500 hover:text-gray-700'
                  }`}
              >
                ADDRESS
              </button>
            </div>
            <Button
              variant="ghost"
              onClick={handleSignOut}
              className="text-[#B50141] text-xl font-bangers hover:bg-red-50"
            >
              LOG OUT
            </Button>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        <div className="p-6 ">
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Your orders</h2>

              {allOrders.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                    <Package className="h-10 w-10 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No orders yet</h3>
                  <p className="text-gray-600 mb-6">Start shopping to see your orders here</p>
                  <Button asChild className="bg-gray-900 hover:bg-gray-800">
                    <Link href="/shop">Start Shopping</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {allOrders.map(({ node: order }) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-6 border border-gray-200 rounded-xl hover:shadow-md transition-all bg-white"
                    >
                      {/* Product Image */}
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                          {order.lineItems.edges[0]?.node.variant?.image?.url ? (
                            <img
                              src={order.lineItems.edges[0].node.variant.image.url}
                              alt={order.lineItems.edges[0].node.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package className="h-8 w-8 text-gray-400" />
                            </div>
                          )}
                        </div>

                        {/* Order Details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-gray-900 text-lg mb-1 truncate">
                            {order.lineItems.edges[0]?.node.title || 'Order Item'}
                          </h3>
                          <p className="text-sm text-gray-600 mb-2">
                            {order.lineItems.edges[0]?.node.variant?.title || '6-inch-scale Marvel'}
                          </p>
                          <div className="flex items-center gap-3 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              Order Id: <span className="font-mono">{order.orderNumber}</span>
                            </span>
                            <button className="text-gray-400 hover:text-gray-600">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Price and Track */}
                      <div className="flex flex-col items-end gap-3 ml-4">
                        <div className="text-right">
                          <div className="text-sm text-gray-600 mb-1">Total</div>
                          <div className="text-xl font-bold text-gray-900">
                            {formatPrice(order.totalPrice.amount, order.totalPrice.currencyCode)}
                          </div>
                        </div>
                        <Button
                          size="sm"
                          className="bg-gray-900 hover:bg-gray-800 text-white rounded-full px-6"
                          asChild
                        >
                          <a
                            href={order.statusUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Track Order
                          </a>
                        </Button>

                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'address' && (
            <div className="space-y-6">
              {customer.defaultAddress ? (
                <div className="rounded-2xl p-8 bg-white border-r-4 border-b-4 border-r-[#323232] border-b-[#323232]">
                  <div className="flex items-start justify-between mb-6">
                    <h3 className="text-base font-bold text-[#626262]">Default Address</h3>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-gray-900 text-white bg-[#323232] hover:bg-gray-50 hover:text-gray-900 rounded-full px-6"
                        onClick={() => {
                          setIsEditing(!isEditing);
                          if (!isEditing) {
                            setErrors({});
                          }
                        }}
                      >
                        {isEditing ? 'Cancel' : 'Edit'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-gray-900 text-white bg-[#323232] hover:bg-gray-50 hover:text-gray-900 rounded-full px-6"
                      >
                        Delete
                      </Button>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Input
                            name="firstName"
                            value={editedData.firstName}
                            onChange={handleInputChange}
                            placeholder="First Name"
                            className={`border-gray-300 ${errors.firstName ? 'border-red-500' : ''}`}
                          />
                          {errors.firstName && (
                            <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
                          )}
                        </div>
                        <div>
                          <Input
                            name="lastName"
                            value={editedData.lastName}
                            onChange={handleInputChange}
                            placeholder="Last Name"
                            className={`border-gray-300 ${errors.lastName ? 'border-red-500' : ''}`}
                          />
                          {errors.lastName && (
                            <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
                          )}
                        </div>
                      </div>
                      <div>
                        <Input
                          name="address"
                          value={editedData.address}
                          onChange={handleInputChange}
                          placeholder="Address Line 1"
                          className={`border-gray-300 ${errors.address ? 'border-red-500' : ''}`}
                        />
                        {errors.address && (
                          <p className="text-red-500 text-sm mt-1">{errors.address}</p>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Input
                            name="city"
                            value={editedData.city}
                            onChange={handleInputChange}
                            placeholder="City"
                            className={`border-gray-300 ${errors.city ? 'border-red-500' : ''}`}
                          />
                          {errors.city && (
                            <p className="text-red-500 text-sm mt-1">{errors.city}</p>
                          )}
                        </div>
                        <div>
                          <Input
                            name="province"
                            value={editedData.province}
                            onChange={handleInputChange}
                            placeholder="State/Province"
                            className={`border-gray-300 ${errors.province ? 'border-red-500' : ''}`}
                          />
                          {errors.province && (
                            <p className="text-red-500 text-sm mt-1">{errors.province}</p>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Input
                            name="zip"
                            value={editedData.zip}
                            onChange={handleInputChange}
                            placeholder="Postal Code"
                            className={`border-gray-300 ${errors.zip ? 'border-red-500' : ''}`}
                          />
                          {errors.zip && (
                            <p className="text-red-500 text-sm mt-1">{errors.zip}</p>
                          )}
                        </div>
                        <div>
                          <Input
                            name="country"
                            value={editedData.country}
                            onChange={handleInputChange}
                            placeholder="Country"
                            className={`border-gray-300 ${errors.country ? 'border-red-500' : ''}`}
                          />
                          {errors.country && (
                            <p className="text-red-500 text-sm mt-1">{errors.country}</p>
                          )}
                        </div>
                      </div>
                      <div>
                        <Input
                          name="phone"
                          value={editedData.phone}
                          onChange={handleInputChange}
                          placeholder="Phone Number"
                          type="tel"
                          className={`border-gray-300 ${errors.phone ? 'border-red-500' : ''}`}
                        />
                        {errors.phone && (
                          <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                        )}
                      </div>
                      <Button
                        className="w-full bg-gray-900 hover:bg-gray-800 rounded-full"
                        onClick={handleSave}
                        disabled={isSaving}
                      >
                        {isSaving ? 'Saving...' : 'Save Changes'}
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2 text-gray-700">
                      <p className="font-normal font-bangers text-2xl text-gray-900">
                        {customer.firstName} {customer.lastName}
                      </p>
                      <p className="leading-relaxed font-comicNeue">
                        <span className="font-semibold">Address:</span>{' '}
                        {customer.defaultAddress.address1}
                      </p>
                      <p className="font-comicNeue">
                        {customer.defaultAddress.city}, {customer.defaultAddress.province}{' '}
                        {customer.defaultAddress.zip}
                      </p>
                      <p className="font-comicNeue">{customer.defaultAddress.country}</p>
                      {customer.phone && (
                        <p className="font-comicNeue">
                          <span className="font-semibold">Phone No:</span> {customer.phone}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {!isEditing ? (
                    <div className="rounded-2xl p-8 bg-white border-r-4 border-b-4 border-r-[#323232] border-b-[#323232]">
                      <h3 className="text-base font-bold text-[#626262] mb-6">Default Address</h3>
                      <div className="space-y-2 text-gray-700 mb-8">
                        <p className="font-normal font-bangers text-2xl text-gray-900">
                          {customer.firstName} {customer.lastName}
                        </p>
                        <p className="font-comicNeue">
                          <span className="font-semibold">Email:</span> {customer.email}
                        </p>
                        {customer.phone && (
                          <p className="font-comicNeue">
                            <span className="font-semibold">Phone:</span> {customer.phone}
                          </p>
                        )}
                      </div>
                      <div className="text-center py-8">
                        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                          <MapPin className="h-10 w-10 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">No address added</h3>
                        <p className="text-gray-600 mb-6">Add your delivery address</p>
                        <Button
                          className="bg-gray-900 hover:bg-gray-800 rounded-full px-8"
                          onClick={() => {
                            setIsEditing(true);
                            setErrors({});
                          }}
                        >
                          Add Address
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-2xl p-8 bg-white border-r-4 border-b-4 border-r-[#323232] border-b-[#323232]">
                      <h3 className="text-lg font-bold text-gray-900 mb-6">Add New Address</h3>
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Input
                              name="firstName"
                              value={editedData.firstName}
                              onChange={handleInputChange}
                              placeholder="First Name"
                              className={`border-gray-300 ${errors.firstName ? 'border-red-500' : ''}`}
                            />
                            {errors.firstName && (
                              <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>
                            )}
                          </div>
                          <div>
                            <Input
                              name="lastName"
                              value={editedData.lastName}
                              onChange={handleInputChange}
                              placeholder="Last Name"
                              className={`border-gray-300 ${errors.lastName ? 'border-red-500' : ''}`}
                            />
                            {errors.lastName && (
                              <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>
                            )}
                          </div>
                        </div>
                        <div>
                          <Input
                            name="address"
                            value={editedData.address}
                            onChange={handleInputChange}
                            placeholder="Address Line 1"
                            className={`border-gray-300 ${errors.address ? 'border-red-500' : ''}`}
                          />
                          {errors.address && (
                            <p className="text-red-500 text-sm mt-1">{errors.address}</p>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Input
                              name="city"
                              value={editedData.city}
                              onChange={handleInputChange}
                              placeholder="City"
                              className={`border-gray-300 ${errors.city ? 'border-red-500' : ''}`}
                            />
                            {errors.city && (
                              <p className="text-red-500 text-sm mt-1">{errors.city}</p>
                            )}
                          </div>
                          <div>
                            <Input
                              name="province"
                              value={editedData.province}
                              onChange={handleInputChange}
                              placeholder="State/Province"
                              className={`border-gray-300 ${errors.province ? 'border-red-500' : ''}`}
                            />
                            {errors.province && (
                              <p className="text-red-500 text-sm mt-1">{errors.province}</p>
                            )}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Input
                              name="zip"
                              value={editedData.zip}
                              onChange={handleInputChange}
                              placeholder="Postal Code"
                              className={`border-gray-300 ${errors.zip ? 'border-red-500' : ''}`}
                            />
                            {errors.zip && (
                              <p className="text-red-500 text-sm mt-1">{errors.zip}</p>
                            )}
                          </div>
                          <div>
                            <Input
                              name="country"
                              value={editedData.country}
                              onChange={handleInputChange}
                              placeholder="Country"
                              className={`border-gray-300 ${errors.country ? 'border-red-500' : ''}`}
                            />
                            {errors.country && (
                              <p className="text-red-500 text-sm mt-1">{errors.country}</p>
                            )}
                          </div>
                        </div>
                        <div>
                          <Input
                            name="phone"
                            value={editedData.phone}
                            onChange={handleInputChange}
                            placeholder="Phone Number"
                            type="tel"
                            className={`border-gray-300 ${errors.phone ? 'border-red-500' : ''}`}
                          />
                          {errors.phone && (
                            <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
                          )}
                        </div>
                        <div className="flex gap-4">
                          <Button
                            variant="outline"
                            className="flex-1 border-gray-900 text-gray-900 hover:bg-gray-50 rounded-full"
                            onClick={() => {
                              setIsEditing(false);
                              setErrors({});
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            className="flex-1 bg-gray-900 hover:bg-gray-800 rounded-full"
                            onClick={handleSave}
                            disabled={isSaving}
                          >
                            {isSaving ? 'Saving...' : 'Save Address'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}