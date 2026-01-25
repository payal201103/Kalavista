'use client';

import { useState } from 'react';
import { Metadata } from 'next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Package, 
  Truck, 
  MapPin, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Search,
  ExternalLink,
  Phone,
  Mail
} from 'lucide-react';


// Note: In a real implementation, you'd import a proper map component
// For this example, we'll create a placeholder map component
const MapPlaceholder = ({ trackingData }: { trackingData: any }) => (
  <div className="w-full h-64 bg-muted rounded-lg flex items-center justify-center border-2 border-dashed border-muted-foreground/25">
    <div className="text-center">
      <MapPin className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">
        {trackingData ? `Tracking: ${trackingData.location}` : 'Enter tracking number to view map'}
      </p>
    </div>
  </div>
);

interface TrackingEvent {
  timestamp: string;
  location: string;
  status: string;
  description: string;
  completed: boolean;
}

interface TrackingData {
  trackingNumber: string;
  status: string;
  estimatedDelivery: string;
  currentLocation: string;
  location: string;
  carrier: string;
  service: string;
  events: TrackingEvent[];
  packageDetails: {
    weight: string;
    dimensions: string;
    contents: string;
  };
  deliveryAddress: {
    name: string;
    address: string;
    city: string;
    state: string;
    zip: string;
  };
}

export default function TrackOrderPage() {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [trackingData, setTrackingData] = useState<TrackingData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const storeName = 'Kalavista';

  // Sample tracking data for demonstration
  const sampleTrackingData: TrackingData = {
    trackingNumber: 'TRK123456789',
    status: 'In Transit',
    estimatedDelivery: 'July 1, 2025 by 8:00 PM',
    currentLocation: 'Distribution Center - Chicago, IL',
    location: 'Chicago, IL',
    carrier: 'FedEx',
    service: 'FedEx Ground',
    events: [
      {
        timestamp: '2025-07-04 2:45 PM',
        location: 'Chicago, IL',
        status: 'In Transit',
        description: 'Package arrived at distribution center',
        completed: true,
      },
      {
        timestamp: '2025-07-04 8:30 AM',
        location: 'Indianapolis, IN',
        status: 'In Transit',
        description: 'Departed from facility',
        completed: true,
      },
      {
        timestamp: '2025-07-03 11:15 PM',
        location: 'Indianapolis, IN',
        status: 'In Transit',
        description: 'Arrived at sorting facility',
        completed: true,
      },
      {
        timestamp: '2025-07-02 3:20 PM',
        location: 'Memphis, TN',
        status: 'In Transit',
        description: 'Package sorted and loaded for transport',
        completed: true,
      },
      {
        timestamp: '2025-07-01 9:45 AM',
        location: 'Our Facility',
        status: 'Shipped',
        description: 'Package picked up by carrier',
        completed: true,
      },
      {
        timestamp: '2025-07-01 4:30 PM',
        location: 'Our Facility',
        status: 'Processing',
        description: 'Order packaged and ready for shipment',
        completed: true,
      },
    ],
    packageDetails: {
      weight: '2.5 lbs',
      dimensions: '12" x 8" x 4"',
      contents: 'Clothing items (2)',
    },
    deliveryAddress: {
      name: 'John Doe',
      address: '123 Main Street',
      city: 'Chicago',
      state: 'IL',
      zip: '60601',
    },
  };

  const handleTrackPackage = async () => {
    if (!trackingNumber.trim()) {
      setError('Please enter a tracking number');
      return;
    }

    setIsLoading(true);
    setError('');

    // Simulate API call
    setTimeout(() => {
      // For demo purposes, show sample data for any tracking number
      if (trackingNumber.trim().length >= 6) {
        setTrackingData({
          ...sampleTrackingData,
          trackingNumber: trackingNumber.trim(),
        });
      } else {
        setError('Tracking number not found. Please check your tracking number and try again.');
      }
      setIsLoading(false);
    }, 1500);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'in transit':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'shipped':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'processing':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'exception':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Track Your Order</h1>
          <p className="text-muted-foreground text-lg">
            Enter your tracking number to get real-time updates on your package
          </p>
        </div>

        {/* Tracking Form */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Enter your tracking number (e.g., TRK123456789)"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleTrackPackage()}
                  className="text-lg"
                />
              </div>
              <Button 
                onClick={handleTrackPackage} 
                disabled={isLoading}
                className="md:px-8"
              >
                {isLoading ? (
                  <>
                    <Clock className="h-4 w-4 mr-2 animate-spin" />
                    Tracking...
                  </>
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Track Package
                  </>
                )}
              </Button>
            </div>
            {error && (
              <Alert className="mt-4" variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>

        {/* Tracking Results */}
        {trackingData && (
          <div className="space-y-8">
            {/* Status Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <Package className="h-6 w-6 text-primary" />
                    <h3 className="font-semibold">Tracking Number</h3>
                  </div>
                  <p className="text-lg font-mono">{trackingData.trackingNumber}</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    {trackingData.carrier} - {trackingData.service}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <Truck className="h-6 w-6 text-primary" />
                    <h3 className="font-semibold">Current Status</h3>
                  </div>
                  <Badge className={getStatusColor(trackingData.status)}>
                    {trackingData.status}
                  </Badge>
                  <p className="text-sm text-muted-foreground mt-2">
                    {trackingData.currentLocation}
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <Clock className="h-6 w-6 text-primary" />
                    <h3 className="font-semibold">Estimated Delivery</h3>
                  </div>
                  <p className="text-lg font-medium">{trackingData.estimatedDelivery}</p>
                </CardContent>
              </Card>
            </div>

            {/* Map and Package Details */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Interactive Map */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Package Location
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <MapPlaceholder trackingData={trackingData} />
                  <div className="mt-4 p-3 bg-muted rounded-lg">
                    <p className="text-sm font-medium">Current Location:</p>
                    <p className="text-muted-foreground">{trackingData.currentLocation}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Package Details */}
              <Card>
                <CardHeader>
                  <CardTitle>Package Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Delivery Address</h4>
                    <div className="text-sm text-muted-foreground">
                      <p>{trackingData.deliveryAddress.name}</p>
                      <p>{trackingData.deliveryAddress.address}</p>
                      <p>
                        {trackingData.deliveryAddress.city}, {trackingData.deliveryAddress.state} {trackingData.deliveryAddress.zip}
                      </p>
                    </div>
                  </div>
                  <Separator />
                  <div>
                    <h4 className="font-medium mb-2">Package Information</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Weight:</p>
                        <p>{trackingData.packageDetails.weight}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Dimensions:</p>
                        <p>{trackingData.packageDetails.dimensions}</p>
                      </div>
                    </div>
                    <div className="mt-2">
                      <p className="text-muted-foreground text-sm">Contents:</p>
                      <p className="text-sm">{trackingData.packageDetails.contents}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tracking Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Tracking History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {trackingData.events.map((event, index) => (
                    <div key={index} className="flex items-start gap-4">
                      <div className="flex-shrink-0 mt-1">
                        {event.completed ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : (
                          <div className="h-5 w-5 rounded-full border-2 border-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-medium">{event.description}</p>
                          <Badge 
                            variant="outline" 
                            className={event.completed ? 'border-green-200 text-green-700' : ''}
                          >
                            {event.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{event.location}</p>
                        <p className="text-xs text-muted-foreground">{event.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Carrier Information */}
            <Card>
              <CardHeader>
                <CardTitle>Carrier Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-2">Track Directly with {trackingData.carrier}</h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      You can also track your package directly on the carrier's website for additional details.
                    </p>
                    <Button variant="outline" className="w-full md:w-auto">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Visit {trackingData.carrier} Website
                    </Button>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Need Help?</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        <span>1-800-123-4567</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        <span>kalavista.official@gmail.com</span>
                      </div>
                      <p className="text-muted-foreground mt-2">
                        Monday - Friday: 9 AM - 6 PM EST
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Help Section */}
        {!trackingData && (
          <Card>
            <CardHeader>
              <CardTitle>Where to Find Your Tracking Number</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-2">Shipping Confirmation Email</h4>
                  <p className="text-sm text-muted-foreground">
                    Your tracking number was included in the shipping confirmation email sent when your order shipped.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Order Confirmation Page</h4>
                  <p className="text-sm text-muted-foreground">
                    You can also find your tracking number by logging into your account and viewing your order history.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">SMS Notifications</h4>
                  <p className="text-sm text-muted-foreground">
                    If you opted for SMS updates, your tracking number was included in the shipping notification text.
                  </p>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Contact Customer Service</h4>
                  <p className="text-sm text-muted-foreground">
                    Can't find your tracking number? Contact us at 1-800-123-4567 or kalavista.official@gmail.com.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
