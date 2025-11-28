import { Metadata } from 'next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';


export const metadata: Metadata = {
  title: 'Privacy Policy - Shopify eCommerce Template',
  description: 'Our privacy policy explains how we collect, use, and protect your personal information.',
  keywords: ['privacy policy', 'data protection', 'personal information', 'cookies', 'gdpr'],
};

export default function PrivacyPolicyPage() {
  const lastUpdated = 'July 1, 2025';
  const storeName = 'My Store';

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl text-[#B50141]  font-bold mb-4">Privacy Policy</h1>
          <p className="text-muted-foreground">
            Last updated: {lastUpdated}
          </p>
        </div>

        <Card>
          <CardContent className="p-8 space-y-8">
            {/* Introduction */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Introduction</h2>
              <p className="text-muted-foreground">
                We respect your privacy and are committed to protecting your personal data. This privacy policy 
                will inform you about how we look after your personal data when you visit our website and tell 
                you about your privacy rights and how the law protects you.
              </p>
            </section>

            <Separator />

            {/* Information We Collect */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Information We Collect</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Personal Information</h3>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>Name and contact information (email address, phone number)</li>
                    <li>Billing and shipping addresses</li>
                    <li>Payment information (processed securely by our payment providers)</li>
                    <li>Account credentials (username, password)</li>
                    <li>Order history and preferences</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Automatically Collected Information</h3>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>IP address and browser information</li>
                    <li>Device information and operating system</li>
                    <li>Pages visited and time spent on our website</li>
                    <li>Referring website and search terms used</li>
                    <li>Cookies and similar tracking technologies</li>
                  </ul>
                </div>
              </div>
            </section>

            <Separator />

            {/* How We Use Information */}
            <section>
              <h2 className="text-2xl font-bold mb-4">How We Use Your Information</h2>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>Process and fulfill your orders</li>
                <li>Communicate with you about your orders and account</li>
                <li>Provide customer support and respond to inquiries</li>
                <li>Send marketing communications (with your consent)</li>
                <li>Improve our website and services</li>
                <li>Prevent fraud and ensure security</li>
                <li>Comply with legal obligations</li>
                <li>Analyze website usage and performance</li>
              </ul>
            </section>

            <Separator />

            {/* Information Sharing */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Information Sharing and Disclosure</h2>
              <p className="text-muted-foreground mb-4">
                We do not sell, trade, or otherwise transfer your personal information to third parties except in the following circumstances:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li><strong>Service Providers:</strong> We share information with trusted third-party service providers who assist us in operating our website and conducting business</li>
                <li><strong>Payment Processors:</strong> Payment information is shared with secure payment processing services</li>
                <li><strong>Shipping Partners:</strong> Shipping information is shared with delivery services to fulfill orders</li>
                <li><strong>Legal Requirements:</strong> We may disclose information when required by law or to protect our rights</li>
                <li><strong>Business Transfers:</strong> Information may be transferred in connection with a merger, acquisition, or sale of assets</li>
              </ul>
            </section>

            <Separator />

            {/* Data Security */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Data Security</h2>
              <p className="text-muted-foreground mb-4">
                We implement appropriate security measures to protect your personal information:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>SSL encryption for data transmission</li>
                <li>Secure servers and data centers</li>
                <li>Regular security audits and updates</li>
                <li>Access controls and employee training</li>
                <li>Payment Card Industry (PCI) compliance</li>
              </ul>
            </section>

            <Separator />

            {/* Cookies */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Cookies and Tracking</h2>
              <p className="text-muted-foreground mb-4">
                We use cookies and similar technologies to enhance your experience:
              </p>
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold">Essential Cookies</h3>
                  <p className="text-sm text-muted-foreground">Required for basic website functionality and security</p>
                </div>
                <div>
                  <h3 className="font-semibold">Performance Cookies</h3>
                  <p className="text-sm text-muted-foreground">Help us understand how visitors interact with our website</p>
                </div>
                <div>
                  <h3 className="font-semibold">Marketing Cookies</h3>
                  <p className="text-sm text-muted-foreground">Used to deliver relevant advertisements and track campaign effectiveness</p>
                </div>
              </div>
            </section>

            <Separator />

            {/* Your Rights */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Your Privacy Rights</h2>
              <p className="text-muted-foreground mb-4">
                Depending on your location, you may have the following rights:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li><strong>Access:</strong> Request access to your personal data</li>
                <li><strong>Rectification:</strong> Request correction of inaccurate data</li>
                <li><strong>Erasure:</strong> Request deletion of your data</li>
                <li><strong>Portability:</strong> Request transfer of your data</li>
                <li><strong>Restriction:</strong> Request limitation of data processing</li>
                <li><strong>Objection:</strong> Object to data processing for marketing purposes</li>
                <li><strong>Withdraw Consent:</strong> Withdraw consent for data processing</li>
              </ul>
            </section>

            <Separator />

            {/* Data Retention */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Data Retention</h2>
              <p className="text-muted-foreground">
                We retain your personal information only as long as necessary to fulfill the purposes outlined in this policy, 
                comply with legal obligations, resolve disputes, and enforce our agreements. Account information is typically 
                retained for 7 years after account closure, while marketing data may be retained until you opt out.
              </p>
            </section>

            <Separator />

            {/* International Transfers */}
            <section>
              <h2 className="text-2xl font-bold mb-4">International Data Transfers</h2>
              <p className="text-muted-foreground">
                Your information may be transferred to and processed in countries other than your own. We ensure that such 
                transfers are made in accordance with applicable data protection laws and that appropriate safeguards are in place 
                to protect your personal information.
              </p>
            </section>

            <Separator />

            {/* Updates */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Policy Updates</h2>
              <p className="text-muted-foreground">
                We may update this privacy policy from time to time to reflect changes in our practices or applicable laws. 
                We will notify you of any material changes by posting the updated policy on our website and updating the 
                "Last updated" date. Your continued use of our services after any changes constitutes acceptance of the updated policy.
              </p>
            </section>

            <Separator />

            {/* Contact */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Contact Us</h2>
              <p className="text-muted-foreground mb-4">
                If you have questions about this privacy policy or wish to exercise your privacy rights, please contact us:
              </p>
              <div className="space-y-2 text-muted-foreground">
                <p><strong>Email:</strong> privacy@{storeName}.com</p>
                <p><strong>Phone:</strong> 1-800-123-4567</p>
                <p><strong>Mail:</strong> Privacy Officer, 123 Main Street, City, State 12345</p>
              </div>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
