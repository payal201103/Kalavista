import { Metadata } from 'next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
export const metadata: Metadata = {
  title: 'Help Center - My Store',
  description: 'Find answers to common questions and get help with your orders, shipping, returns, and more.',
  keywords: ['help', 'support', 'faq', 'customer service', 'assistance'],
};

export default function HelpCenterPage() {
  const storeName = 'My Store';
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
          a: 'You can modify or cancel your order within 1 hour of placing it. After that, please contact our customer service team.'
        }
      ]
    },
    {
      title: 'Shipping & Delivery',
      questions: [
        {
          q: 'How long does shipping take?',
          a: 'Standard shipping takes 3-7 business days. Express shipping takes 1-3 business days. Free shipping on orders over $50.'
        },
        {
          q: 'Do you ship internationally?',
          a: 'Yes, we ship to most countries worldwide. International shipping times vary by location (5-14 business days).'
        },
        {
          q: 'What if my package is lost or damaged?',
          a: 'Contact us immediately if your package arrives damaged or goes missing. We will work with you to resolve the issue.'
        }
      ]
    },
    {
      title: 'Returns & Exchanges',
      questions: [
        {
          q: 'What is your return policy?',
          a: 'We offer 30-day returns for most items. Items must be unused, in original packaging, and with tags attached.'
        },
        {
          q: 'How do I start a return?',
          a: 'Visit our Returns & Exchanges page to start your return process. You will receive a prepaid return label.'
        },
        {
          q: 'When will I receive my refund?',
          a: 'Refunds are processed within 5-7 business days after we receive your returned item.'
        }
      ]
    },
    {
      title: 'Products & Sizing',
      questions: [
        {
          q: 'How do I find my size?',
          a: 'Check our Size Guide page for detailed measurements and fitting tips for all product categories.'
        },
        {
          q: 'Are your products authentic?',
          a: 'Yes, all products sold on our store are 100% authentic and sourced directly from authorized retailers.'
        },
        {
          q: 'Do you restock sold-out items?',
          a: 'We restock popular items regularly. Sign up for email notifications to be notified when items are back in stock.'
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
              <Link href="/returns-exchanges">Returns</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/shipping-info">Shipping Info</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/size-guide">Size Guide</Link>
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
                  Our customer service team is available 24/7 to assist you with any questions or concerns.
                </p>
                <div className="space-y-2">
                  <p><strong>Email:</strong> support@{storeName}.com</p>
                  <p><strong>Phone:</strong> 1-800-123-4567</p>
                  <p><strong>Live Chat:</strong> Available on our website</p>
                </div>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Business Hours</h3>
                <div className="space-y-1 text-muted-foreground">
                  <p>Monday - Friday: 9:00 AM - 8:00 PM EST</p>
                  <p>Saturday: 10:00 AM - 6:00 PM EST</p>
                  <p>Sunday: 12:00 PM - 5:00 PM EST</p>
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
