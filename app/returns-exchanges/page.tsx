import { Metadata } from 'next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import { Package, RotateCcw, Clock, CheckCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Returns & Exchanges - Shopify eCommerce Template',
  description: 'Easy returns and exchanges. 30-day return policy with free return shipping.',
  keywords: ['returns', 'exchanges', 'refund', 'return policy', 'customer service'],
};

export default function ReturnsExchangesPage() {
  const returnSteps = [
    {
      step: 1,
      title: 'Initiate Return',
      description: 'Log into your account or use your order number to start a return request.',
      icon: Package
    },
    {
      step: 2,
      title: 'Print Return Label',
      description: 'We will email you a prepaid return shipping label within 24 hours.',
      icon: RotateCcw
    },
    {
      step: 3,
      title: 'Ship Your Item',
      description: 'Package your item securely and drop it off at any authorized shipping location.',
      icon: Clock
    },
    {
      step: 4,
      title: 'Receive Refund',
      description: 'Once we receive your item, your refund will be processed within 5-7 business days.',
      icon: CheckCircle
    }
  ];

  const returnableItems = [
    'Clothing and accessories in original condition',
    'Shoes (must be unworn with original packaging)',
    'Electronics (in original packaging with all accessories)',
    'Home goods (unused and in original packaging)',
    'Books and media (in original condition)'
  ];

  const nonReturnableItems = [
    'Personalized or customized items',
    'Intimate apparel and swimwear',
    'Perishable goods and food items',
    'Digital downloads and gift cards',
    'Items damaged by misuse'
  ];

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Returns & Exchanges</h1>
          <p className="text-xl text-muted-foreground mb-8">
            We make returns easy with our 30-day return policy
          </p>
          <div className="flex justify-center gap-4">
            <Badge variant="secondary" className="text-sm px-4 py-2">
              30-Day Returns
            </Badge>
            <Badge variant="secondary" className="text-sm px-4 py-2">
              Free Return Shipping
            </Badge>
            <Badge variant="secondary" className="text-sm px-4 py-2">
              Easy Process
            </Badge>
          </div>
        </div>

        {/* Return Process */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">How to Return Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {returnSteps.map((step, index) => {
                const IconComponent = step.icon;
                return (
                  <div key={index} className="text-center">
                    <div className="mb-4">
                      <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-2">
                        <IconComponent className="w-8 h-8 text-primary" />
                      </div>
                      <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center text-sm font-bold mx-auto">
                        {step.step}
                      </div>
                    </div>
                    <h3 className="font-semibold mb-2">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                );
              })}
            </div>
            <div className="text-center mt-8">
              <Button asChild size="lg">
                <Link href="/orders">Start a Return</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Return Policy Details */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-green-600">What Can Be Returned</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {returnableItems.map((item, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl text-red-600">What Cannot Be Returned</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {nonReturnableItems.map((item, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <div className="w-5 h-5 border-2 border-red-500 rounded-full flex items-center justify-center mt-0.5 flex-shrink-0">
                      <div className="w-2 h-0.5 bg-red-500"></div>
                    </div>
                    <span className="text-sm">{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Exchange Information */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Exchanges</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold mb-4">Size Exchanges</h3>
                <p className="text-muted-foreground mb-4">
                  Need a different size? We offer free size exchanges for the same item within 30 days of purchase.
                </p>
                <Button asChild variant="outline">
                  <Link href="/size-guide">View Size Guide</Link>
                </Button>
              </div>
              <div>
                <h3 className="font-semibold mb-4">Color/Style Exchanges</h3>
                <p className="text-muted-foreground mb-4">
                  Want a different color or style? Return your original item and place a new order for the item you prefer.
                </p>
                <Button asChild variant="outline">
                  <Link href="/orders">Exchange Item</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Refund Information */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Refund Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Processing Time</h3>
                <p className="text-muted-foreground">
                  Refunds are processed within 5-7 business days after we receive your returned item. 
                  You will receive an email confirmation once your refund has been processed.
                </p>
              </div>
              <Separator />
              <div>
                <h3 className="font-semibold mb-2">Refund Method</h3>
                <p className="text-muted-foreground">
                  Refunds will be issued to your original payment method. Credit card refunds may take 
                  an additional 3-5 business days to appear on your statement.
                </p>
              </div>
              <Separator />
              <div>
                <h3 className="font-semibold mb-2">Partial Refunds</h3>
                <p className="text-muted-foreground">
                  Items that show signs of use, missing parts, or damage not due to our error may 
                  receive a partial refund at our discretion.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Support */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Need Help?</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-6">
              Our customer service team is here to help with any questions about returns or exchanges.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button asChild>
                <Link href="/support">Contact Support</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/help-center">Visit Help Center</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/track-order">Track Your Order</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
