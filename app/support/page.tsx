'use client';

import Link from 'next/link';
import { ArrowLeft, Mail, Phone, MessageCircle, HelpCircle, FileText, Headphones } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';


export default function SupportPage() {
  const storeName = 'Kalavista';
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center space-x-4 mb-8">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Help & Support</h1>
            <p className="text-muted-foreground">
              We're here to help! Find answers to common questions or get in touch with our support team.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Contact Options */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Headphones className="h-5 w-5" />
                <span>Contact Support</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3 p-3 rounded-lg border">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Email Support</p>
                  <p className="text-sm text-muted-foreground">kalavista.official@gmail.com</p>
                  <p className="text-xs text-muted-foreground">Response within 24 hours</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 rounded-lg border">
                <Phone className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Phone Support</p>
                  <p className="text-sm text-muted-foreground">+91 7703979811</p>
                  <p className="text-xs text-muted-foreground">Mon-Fri 9AM-6PM IST</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-3 rounded-lg border">
                <MessageCircle className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Live Chat</p>
                  <p className="text-sm text-muted-foreground">Available during business hours</p>
                  <Button size="sm" className="mt-2">Start Chat</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Help */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <HelpCircle className="h-5 w-5" />
                <span>Quick Help</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/orders">
                  <FileText className="mr-2 h-4 w-4" />
                  Track My Order
                </Link>
              </Button>

              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/returns">
                  <HelpCircle className="mr-2 h-4 w-4" />
                  Return & Exchange Policy
                </Link>
              </Button>

              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/shipping-info">
                  <Mail className="mr-2 h-4 w-4" />
                  Shipping Information
                </Link>
              </Button>

              <Button variant="outline" className="w-full justify-start" asChild>
                <Link href="/size-guide">
                  <FileText className="mr-2 h-4 w-4" />
                  Size Guide
                </Link>
              </Button>

              <Button variant="outline" className="w-full justify-start">
                <HelpCircle className="mr-2 h-4 w-4" />
                Payment Options
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* FAQ Section */}
        <Card>
          <CardHeader>
            <CardTitle>Frequently Asked Questions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2">How can I track my order?</h3>
                <p className="text-sm text-muted-foreground mb-2">
                  You can track your order by visiting the "My Orders" section in your account or clicking the tracking link in your order confirmation email.
                </p>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/orders">View My Orders →</Link>
                </Button>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-2">What is your return policy?</h3>
                <p className="text-sm text-muted-foreground">
                  We have a strict NO RETURN policy. All sales are final. The only exception is for defective or damaged products with verified video evidence.
                  See our Return & Exchange Policy page for complete details.
                </p>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-2">How long does shipping take?</h3>
                <p className="text-sm text-muted-foreground">
                  Standard shipping typically takes 3-7 business days. Express shipping options are available at checkout
                  for faster delivery (1-3 business days).
                </p>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-2">Do you ship internationally?</h3>
                <p className="text-sm text-muted-foreground">
                  Yes, we ship to most countries worldwide. International shipping costs and delivery times vary by destination.
                  Additional customs fees may apply for international orders.
                </p>
              </div>

              <Separator />

              <div>
                <h3 className="font-semibold mb-2">How can I change or cancel my order?</h3>
                <p className="text-sm text-muted-foreground">
                  Orders can typically be modified or cancelled within 1 hour of placement. After this time,
                  the order may have already been processed for shipping. Contact our support team for assistance.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Still Need Help */}
        <Card className="mt-6">
          <CardContent className="text-center py-8">
            <h2 className="text-xl font-semibold mb-2">Still need help?</h2>
            <p className="text-muted-foreground mb-6">
              Our support team is ready to assist you with any questions or concerns.
            </p>
            <div className="flex flex-col md:flex-row gap-3 justify-center">
              <Button asChild>
                <a href={`mailto:kalavista.official@gmail.com`}>
                  <Mail className="mr-2 h-4 w-4" />
                  Email Support
                </a>
              </Button>
              <Button variant="outline">
                <MessageCircle className="mr-2 h-4 w-4" />
                Start Live Chat
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
