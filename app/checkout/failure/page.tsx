//checkout/failure/page.tsx
'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { AlertCircle, CheckCircle, Mail, Phone, ArrowLeft, Copy, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

function CheckoutFailurePage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const paymentOrderId = searchParams.get('payment_order_id');
  const paymentId = searchParams.get('payment_id');
  const error = searchParams.get('error');
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success(`${label} copied to clipboard`);
    setTimeout(() => setCopied(false), 2000);
  };

  const paymentDetails = {
    razorpayOrderId: paymentOrderId || 'N/A',
    razorpayPaymentId: paymentId || 'N/A',
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8">
        {/* Error Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <div className="rounded-full bg-orange-100 p-4">
              <AlertTriangle className="h-12 w-12 text-orange-600" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Payment Successful, Order Confirmation Pending
          </h1>
          <p className="text-gray-600 mb-6 text-lg">
            Your payment was processed successfully, but we encountered an issue while creating your order.
          </p>
          <div className="flex items-center justify-center space-x-4 mb-4">
            <Badge variant="default" className="bg-green-100 text-green-800 px-4 py-2 text-base">
              <CheckCircle className="h-4 w-4 mr-2 inline" />
              Payment Verified
            </Badge>
            <Badge variant="destructive" className="px-4 py-2 text-base">
              <AlertCircle className="h-4 w-4 mr-2 inline" />
              Order Creation Failed
            </Badge>
          </div>
        </div>

        {/* Important Notice */}
        <Card className="mb-6 border-orange-200 bg-orange-50">
          <CardContent className="pt-6">
            <div className="flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-orange-900 mb-2">Don't Worry - Your Payment is Safe</h3>
                <p className="text-sm text-orange-800">
                  Your payment has been successfully processed and verified. We have received your payment, 
                  but encountered a technical issue while creating your order in our system. Our team will 
                  manually process your order and ensure you receive your items.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Payment Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span>Payment Details</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Razorpay Order ID</label>
                <div className="flex items-center space-x-2 mt-1">
                  <code className="flex-1 bg-gray-100 px-3 py-2 rounded text-sm font-mono break-all">
                    {paymentDetails.razorpayOrderId}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(paymentDetails.razorpayOrderId, 'Order ID')}
                    className="flex-shrink-0"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <Separator />
              
              <div>
                <label className="text-sm font-medium text-gray-600">Razorpay Payment ID</label>
                <div className="flex items-center space-x-2 mt-1">
                  <code className="flex-1 bg-gray-100 px-3 py-2 rounded text-sm font-mono break-all">
                    {paymentDetails.razorpayPaymentId}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(paymentDetails.razorpayPaymentId, 'Payment ID')}
                    className="flex-shrink-0"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {error && (
                <>
                  <Separator />
                  <div>
                    <label className="text-sm font-medium text-gray-600">Error Details</label>
                    <textarea placeholder="Error details" className="mt-1 text-sm text-gray-700 bg-gray-100 px-3 py-2 rounded">
                      {error}
                    </textarea>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* What to Do Next */}
          <Card>
            <CardHeader>
              <CardTitle>What to Do Next</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="rounded-full bg-blue-100 p-2 mt-0.5">
                    <Mail className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Contact Support</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Please contact our support team with your payment details. We'll process your order manually.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="rounded-full bg-green-100 p-2 mt-0.5">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Save Payment Details</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Keep a screenshot or note of your payment IDs for reference when contacting support.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="rounded-full bg-orange-100 p-2 mt-0.5">
                    <AlertCircle className="h-4 w-4 text-orange-600" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">Order Processing</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Our team will review your payment and create your order within 24-48 hours.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Contact Support Section */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Contact Support</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Please reach out to our support team with the payment details above. Include:
            </p>
            <ul className="list-disc list-inside space-y-2 text-sm text-gray-600 mb-6">
              <li>Razorpay Order ID and Payment ID (shown above)</li>
              <li>Your email address used for checkout</li>
              <li>Items you were trying to purchase</li>
              <li>Shipping address details</li>
            </ul>
            
            <div className="flex flex-col md:flex-row gap-3">
              <Link href="/contact" className="flex-1">
                <Button className="w-full">
                  <Mail className="h-4 w-4 mr-2" />
                  Contact Support
                </Button>
              </Link>
              <a href="mailto:kalavista.official@gmail.com" className="flex-1">
                <Button variant="outline" className="w-full">
                  <Mail className="h-4 w-4 mr-2" />
                  Email Support
                </Button>
              </a>
              <a href="tel:+1234567890" className="flex-1">
                <Button variant="outline" className="w-full">
                  <Phone className="h-4 w-4 mr-2" />
                  Call Support
                </Button>
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col md:flex-row gap-4 justify-center mt-8 mb-8">
          <Link href="/">
            <Button variant="outline" size="lg" className="w-full md:w-auto">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Return to Home
            </Button>
          </Link>
          <Link href="/shop">
            <Button variant="outline" size="lg" className="w-full md:w-auto">
              Continue Shopping
            </Button>
          </Link>
        </div>

        {/* FAQ Section */}
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="text-lg">Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold text-sm mb-1">Will I be charged twice?</h4>
              <p className="text-sm text-gray-600">
                No, you will only be charged once. Your payment has been processed successfully and we have the record.
              </p>
            </div>
            <Separator />
            <div>
              <h4 className="font-semibold text-sm mb-1">How long will it take to process my order?</h4>
              <p className="text-sm text-gray-600">
                Our team will manually review and process your order within 24-48 hours. You'll receive a confirmation email once your order is created.
              </p>
            </div>
            <Separator />
            <div>
              <h4 className="font-semibold text-sm mb-1">What if I don't receive my order confirmation?</h4>
              <p className="text-sm text-gray-600">
                If you don't receive a confirmation email within 48 hours, please contact our support team with your payment details.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    }>
      <CheckoutFailurePage />
    </Suspense>
  );
}

