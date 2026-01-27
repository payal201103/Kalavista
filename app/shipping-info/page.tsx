import { Metadata } from 'next';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Truck, Clock, MapPin, Package, Shield, Globe } from 'lucide-react';


export const metadata: Metadata = {
  title: 'Shipping Information - Kalavista',
  description: 'Complete shipping information including delivery options, costs, and tracking details.',
  keywords: ['shipping', 'delivery', 'tracking', 'shipping costs', 'international shipping'],
};

export default function ShippingInfoPage() {
  const storeName = 'Kalavista';
  const shippingMethods = [
    {
      name: 'Standard Shipping',
      icon: <Truck className="h-6 w-6" />,
      time: '5-7 Business Days',
      cost: 'FREE on orders ₹75+',
      description: 'Our most popular shipping option with reliable delivery times.',
      features: ['Tracking included', 'Insurance included', 'Signature not required'],
    },
    {
      name: 'Express Shipping',
      icon: <Clock className="h-6 w-6" />,
      time: '2-3 Business Days',
      cost: '₹9.99',
      description: 'Faster delivery for when you need your items quickly.',
      features: ['Priority handling', 'Tracking included', 'Insurance included'],
    },
    {
      name: 'Overnight Shipping',
      icon: <Package className="h-6 w-6" />,
      time: '1 Business Day',
      cost: '₹24.99',
      description: 'Next-day delivery for urgent orders placed before 2 PM.',
      features: ['Next-day delivery', 'Signature required', 'Full insurance'],
    },
    {
      name: 'International Shipping',
      icon: <Globe className="h-6 w-6" />,
      time: '7-21 Business Days',
      cost: 'Calculated at checkout',
      description: 'Worldwide shipping with customs handling included.',
      features: ['Customs forms included', 'Tracking included', 'Duty calculator'],
    },
  ];

  const domesticZones = [
    { zone: 'Zone 1', regions: 'Same State', time: '1-2 days', cost: '₹4.99' },
    { zone: 'Zone 2', regions: 'Adjacent States', time: '2-3 days', cost: '₹6.99' },
    { zone: 'Zone 3', regions: 'Central US', time: '3-4 days', cost: '₹8.99' },
    { zone: 'Zone 4', regions: 'Coast to Coast', time: '4-5 days', cost: '₹10.99' },
    { zone: 'Zone 5', regions: 'Alaska/Hawaii', time: '5-7 days', cost: '₹15.99' },
  ];

  const internationalRegions = [
    { region: 'Canada', time: '7-10 days', cost: '₹15.99' },
    { region: 'Mexico', time: '10-14 days', cost: '₹18.99' },
    { region: 'Europe', time: '10-15 days', cost: '₹25.99' },
    { region: 'Asia Pacific', time: '12-18 days', cost: '₹28.99' },
    { region: 'South America', time: '14-21 days', cost: '₹32.99' },
    { region: 'Africa', time: '15-21 days', cost: '₹35.99' },
  ];

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl text-[#B50141] font-bold mb-4">Shipping Information</h1>
          <p className="text-muted-foreground text-lg">
            Everything you need to know about our shipping options and delivery services
          </p>
        </div>

        {/* Shipping Methods */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8">Shipping Methods</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {shippingMethods.map((method, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-primary/10 rounded-lg text-primary">
                      {method.icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">{method.name}</h3>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <span>{method.time}</span>
                        <Badge variant="secondary">{method.cost}</Badge>
                      </div>
                    </div>
                  </div>
                  <p className="text-muted-foreground mb-4">{method.description}</p>
                  <ul className="space-y-1">
                    {method.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm">
                        <Shield className="h-4 w-4 text-green-600" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <Separator className="my-16" />

        {/* Domestic Shipping Zones */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8">Domestic Shipping Zones</h2>
          <Card>
            <CardContent className="p-6">
              <p className="text-muted-foreground mb-6">
                Shipping costs and delivery times vary by location within the United States.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Zone</th>
                      <th className="text-left py-3 px-4">Regions</th>
                      <th className="text-left py-3 px-4">Delivery Time</th>
                      <th className="text-left py-3 px-4">Standard Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {domesticZones.map((zone, index) => (
                      <tr key={index} className="border-b">
                        <td className="py-3 px-4 font-medium">{zone.zone}</td>
                        <td className="py-3 px-4 text-muted-foreground">{zone.regions}</td>
                        <td className="py-3 px-4">{zone.time}</td>
                        <td className="py-3 px-4">
                          <Badge variant="outline">{zone.cost}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </section>

        <Separator className="my-16" />

        {/* International Shipping */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8">International Shipping</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-4">International Rates & Times</h3>
                <div className="space-y-3">
                  {internationalRegions.map((region, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium">{region.region}</p>
                        <p className="text-sm text-muted-foreground">{region.time}</p>
                      </div>
                      <Badge variant="outline">{region.cost}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-4">International Shipping Notes</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Customs & Duties</h4>
                    <p className="text-sm text-muted-foreground">
                      International orders may be subject to customs duties, taxes, and fees imposed by the destination country. 
                      These charges are the responsibility of the recipient.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Restricted Items</h4>
                    <p className="text-sm text-muted-foreground">
                      Some products cannot be shipped internationally due to shipping restrictions or local regulations. 
                      These items will be noted during checkout.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Address Requirements</h4>
                    <p className="text-sm text-muted-foreground">
                      Please ensure your international shipping address is complete and accurate, including postal codes 
                      and any required regional information.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <Separator className="my-16" />

        {/* Processing & Handling */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8">Processing & Handling</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Package className="h-6 w-6 text-primary" />
                  <h3 className="text-lg font-semibold">Order Processing</h3>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Orders placed before 2 PM EST ship same day</li>
                  <li>• Orders placed after 2 PM EST ship next business day</li>
                  <li>• Weekend orders process on Monday</li>
                  <li>• Holiday processing times may vary</li>
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <MapPin className="h-6 w-6 text-primary" />
                  <h3 className="text-lg font-semibold">Shipping Address</h3>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Ensure address accuracy to avoid delays</li>
                  <li>• PO Boxes accepted for standard shipping</li>
                  <li>• Business addresses for faster delivery</li>
                  <li>• Address changes possible within 1 hour</li>
                </ul>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Shield className="h-6 w-6 text-primary" />
                  <h3 className="text-lg font-semibold">Package Security</h3>
                </div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• All packages fully insured</li>
                  <li>• Secure packaging for fragile items</li>
                  <li>• Tracking provided for all shipments</li>
                  <li>• Signature required for orders over ₹200</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        <Separator className="my-16" />

        {/* Delivery Information */}
        <section className="mb-16">
          <h2 className="text-3xl font-bold mb-8">Delivery Information</h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-4">What to Expect</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Tracking Updates</h4>
                    <p className="text-sm text-muted-foreground">
                      You'll receive tracking information via email once your order ships. Track your package 
                      in real-time using our order tracking system.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Delivery Attempts</h4>
                    <p className="text-sm text-muted-foreground">
                      Carriers will attempt delivery up to 3 times. If unsuccessful, packages will be held 
                      at the local facility for pickup.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Package Requirements</h4>
                    <p className="text-sm text-muted-foreground">
                      Someone 18+ must be available to receive packages requiring signature. Valid ID may be required.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Damage or Defective Items</h4>
                    <p className="text-sm text-muted-foreground">
                      If you receive a damaged or defective product, record an unedited video from package opening 
                      and submit it within 48 hours. See our Return & Exchange Policy for complete details.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-4">Delivery Issues</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Lost or Damaged Packages</h4>
                    <p className="text-sm text-muted-foreground">
                      Contact us immediately if your package is lost or damaged. We'll work with the carrier 
                      to resolve the issue and ensure you receive your order.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Incorrect Address</h4>
                    <p className="text-sm text-muted-foreground">
                      If you provided an incorrect address, additional shipping charges may apply for 
                      address correction or rerouting.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Weather Delays</h4>
                    <p className="text-sm text-muted-foreground">
                      Severe weather conditions may cause shipping delays. We'll notify you of any 
                      significant delays affecting your order.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <Separator className="my-16" />

        {/* Contact & Support */}
        <section>
          <h2 className="text-3xl font-bold mb-8">Shipping Support</h2>
          <Card>
            <CardContent className="p-8">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Need Help with Your Shipment?</h3>
                <p className="text-muted-foreground mb-6">
                  Our shipping support team is here to help with tracking, delivery issues, and shipping questions.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <h4 className="font-medium mb-2">Email Support</h4>
                    <p className="text-sm text-muted-foreground">kalavista.official@gmail.com</p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Phone Support</h4>
                    <p className="text-sm text-muted-foreground">+91 7703979811</p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Damage Claims</h4>
                    <p className="text-sm text-muted-foreground">claims@kalavista.official@gmail.com</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
