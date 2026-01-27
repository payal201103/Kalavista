import { Metadata } from 'next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Help Center - Kalavista',
  description: 'Find answers to common questions and get help with your orders, shipping, and policies.',
  keywords: ['help', 'support', 'faq', 'customer service', 'assistance'],
};

export default function HelpCenterPage() {
  const faqCategories = [
    {
      title: 'Orders & Payment',
      questions: [
        {
          q: 'How can I track my order?',
          a: 'You can track your order by visiting our Track Your Order page and entering your order number and email address.'
        },
        {
          q: 'What payment methods do you accept?',
          a: 'We accept all major credit cards (Visa, MasterCard, American Express), PayPal, Apple Pay, and Google Pay.'
        },
        {
          q: 'Can I modify or cancel my order?',
          a: 'You can modify or cancel your order within 1 hour of placing it. After that, please contact our customer service team immediately.'
        }
      ]
    },
    {
      title: 'Shipping & Delivery',
      questions: [
        {
          q: 'How long does shipping take?',
          a: 'Standard shipping takes 5-7 business days. Express shipping takes 2-3 business days. Free shipping on orders over ₹75.'
        },
        {
          q: 'Do you ship internationally?',
          a: 'Yes, we ship to most countries worldwide. International shipping times vary by location (7-21 business days).'
        },
        {
          q: 'What if my package is lost or damaged?',
          a: 'Contact us immediately with video evidence of the damage (unedited, continuous recording showing package opening). We will work to resolve the issue.'
        }
      ]
    },
    {
      title: 'Returns & Exchanges',
      questions: [
        {
          q: 'What is your return policy?',
          a: 'We have a strict NO RETURN policy. All sales are final. The only exception is for defective or damaged products with verified video evidence.'
        },
        {
          q: 'How do I file a damage claim?',
          a: 'Record an unedited video from package opening showing all damage, include your order number, and email within 48 hours of delivery to kalavista.official@gmail.com.'
        },
        {
          q: 'When will I receive my refund for a damage claim?',
          a: 'Refunds for approved damage claims are processed within 5-7 business days after we receive your video evidence and verify the claim.'
        }
      ]
    },
    {
      title: 'Damage Claims',
      questions: [
        {
          q: 'What video evidence do I need to provide?',
          a: 'Video must be continuous (no cuts/edits), show unopened package, unboxing process, and damaged areas clearly. Device timestamp must be visible throughout.'
        },
        {
          q: 'What qualifies as a valid damage claim?',
          a: 'Product arrived broken, with manufacturing defects, missing components, or damaged during transit. Claim must be submitted within 48 hours of delivery.'
        },
        {
          q: 'Will my claim be accepted without video?',
          a: 'No. All claims without proper video documentation will be automatically rejected. Video is mandatory and must meet all specifications.'
        }
      ]
    }
  ];

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl text-[#B50141] font-bold mb-4">Help Center</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Find answers to common questions and get the help you need
          </p>
          
          {/* Quick Links */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Button asChild variant="outline">
              <Link href="/track-order">Track Order</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/returns-exchanges">Policy</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/shipping-info">Shipping Info</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/support">Support</Link>
            </Button>
          </div>
        </div>

        {/* FAQ Categories */}
        <div className="space-y-8">
          {faqCategories.map((category, categoryIndex) => (
            <Card key={categoryIndex}>
              <CardHeader>
                <CardTitle className="text-2xl">{category.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {category.questions.map((faq, faqIndex) => (
                    <div key={faqIndex}>
                      <h3 className="font-semibold text-lg mb-2">{faq.q}</h3>
                      <p className="text-muted-foreground">{faq.a}</p>
                      {faqIndex < category.questions.length - 1 && (
                        <Separator className="mt-4" />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Contact Section */}
        <Card className="mt-12">
          <CardHeader>
            <CardTitle className="text-2xl">Still Need Help?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold mb-2">Contact Customer Service</h3>
                <p className="text-muted-foreground mb-4">
                  Our customer service team is available to assist you with any questions or concerns.
                </p>
                <div className="space-y-2">
                  <p><strong>Email:</strong> kalavista.official@gmail.com</p>
                  <p><strong>Phone:</strong> +91 7703979811</p>
                  <p><strong>Live Chat:</strong> Available on our website</p>
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-2">For Damage Claims</h3>
                <div className="space-y-1 text-muted-foreground">
                  <p><strong>Email:</strong> claims@kalavista.official@gmail.com</p>
                  <p className="text-sm mt-3">Submit your unedited video evidence within 48 hours of delivery</p>
                </div>
                <Button asChild className="mt-4">
                  <Link href="/support">Contact Support</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
