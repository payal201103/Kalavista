import { Metadata } from 'next';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';


export const metadata: Metadata = {
  title: 'Cookie Policy - Shopify eCommerce Template',
  description: 'Learn about how we use cookies and similar technologies on our website.',
  keywords: ['cookie policy', 'cookies', 'tracking', 'privacy', 'data protection'],
};

export default function CookiePolicyPage() {
  const lastUpdated = 'July 1, 2025';
  const storeName = 'My Store';

  const cookieTypes = [
    {
      name: 'Essential Cookies',
      purpose: 'Required for the website to function properly',
      retention: 'Session/1 year',
      canOptOut: false,
      examples: ['Authentication', 'Shopping cart', 'Security'],
    },
    {
      name: 'Performance Cookies',
      purpose: 'Help us understand how visitors interact with our website',
      retention: '2 years',
      canOptOut: true,
      examples: ['Google Analytics', 'Page load times', 'Error tracking'],
    },
    {
      name: 'Functional Cookies',
      purpose: 'Remember your preferences and provide enhanced features',
      retention: '1 year',
      canOptOut: true,
      examples: ['Language preferences', 'Location settings', 'Accessibility options'],
    },
    {
      name: 'Marketing Cookies',
      purpose: 'Used to deliver relevant advertisements and track campaign effectiveness',
      retention: '13 months',
      canOptOut: true,
      examples: ['Facebook Pixel', 'Google Ads', 'Retargeting'],
    },
  ];

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl text-[#B50141] font-bold mb-4">Cookie Policy</h1>
          <p className="text-muted-foreground">
            Last updated: {lastUpdated}
          </p>
        </div>

        <Card>
          <CardContent className="p-8 space-y-8">
            {/* Introduction */}
            <section>
              <h2 className="text-2xl font-bold mb-4">What Are Cookies?</h2>
              <p className="text-muted-foreground mb-4">
                Cookies are small text files that are placed on your computer or mobile device when you visit a website. 
                They are widely used to make websites work more efficiently and to provide information to website owners.
              </p>
              <p className="text-muted-foreground">
                This Cookie Policy explains how we use cookies and similar technologies on our website, what types of 
                cookies we use, and how you can control your cookie preferences.
              </p>
            </section>

            <Separator />

            {/* How We Use Cookies */}
            <section>
              <h2 className="text-2xl font-bold mb-4">How We Use Cookies</h2>
              <p className="text-muted-foreground mb-4">
                We use cookies for several reasons:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>To ensure our website functions properly and securely</li>
                <li>To remember your preferences and settings</li>
                <li>To analyze how our website is used and improve user experience</li>
                <li>To provide personalized content and advertisements</li>
                <li>To measure the effectiveness of our marketing campaigns</li>
                <li>To prevent fraud and enhance security</li>
              </ul>
            </section>

            <Separator />

            {/* Types of Cookies */}
            <section>
              <h2 className="text-2xl font-bold mb-6">Types of Cookies We Use</h2>
              <div className="space-y-6">
                {cookieTypes.map((cookieType, index) => (
                  <Card key={index} className="border-l-4 border-l-primary">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-semibold">{cookieType.name}</h3>
                        <div className="flex gap-2">
                          <Badge variant={cookieType.canOptOut ? "secondary" : "destructive"}>
                            {cookieType.canOptOut ? "Optional" : "Required"}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-muted-foreground mb-3">{cookieType.purpose}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p><strong>Retention Period:</strong> {cookieType.retention}</p>
                        </div>
                        <div>
                          <p><strong>Can Opt Out:</strong> {cookieType.canOptOut ? 'Yes' : 'No'}</p>
                        </div>
                      </div>
                      <div className="mt-3">
                        <p className="text-sm font-medium mb-1">Examples:</p>
                        <div className="flex flex-wrap gap-1">
                          {cookieType.examples.map((example, idx) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {example}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            <Separator />

            {/* Third-Party Cookies */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Third-Party Cookies</h2>
              <p className="text-muted-foreground mb-4">
                In addition to our own cookies, we may also use various third-party cookies to report usage 
                statistics, deliver advertisements, and provide enhanced functionality.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-2">Google Analytics</h3>
                    <p className="text-sm text-muted-foreground">
                      Helps us understand how visitors use our website by collecting anonymous usage data.
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-2">Social Media Plugins</h3>
                    <p className="text-sm text-muted-foreground">
                      Allow you to share content on social media platforms and may track your interactions.
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-2">Payment Processors</h3>
                    <p className="text-sm text-muted-foreground">
                      Secure cookies used by payment partners to process transactions safely.
                    </p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-2">Customer Support</h3>
                    <p className="text-sm text-muted-foreground">
                      Live chat and support tools that help us provide better customer service.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </section>

            <Separator />

            {/* Managing Cookie Preferences */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Managing Your Cookie Preferences</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Cookie Consent Banner</h3>
                  <p className="text-muted-foreground">
                    When you first visit our website, you'll see a cookie consent banner where you can choose 
                    which types of cookies to accept. You can update your preferences at any time by clicking 
                    the "Cookie Settings" link in our website footer.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Browser Settings</h3>
                  <p className="text-muted-foreground mb-2">
                    Most web browsers allow you to control cookies through their settings. You can:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>View which cookies are stored on your device</li>
                    <li>Delete cookies that have already been set</li>
                    <li>Block all cookies from being set</li>
                    <li>Block third-party cookies specifically</li>
                    <li>Set up exceptions for specific websites</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Opt-Out Links</h3>
                  <p className="text-muted-foreground mb-2">
                    You can opt out of specific tracking cookies using these links:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>Google Analytics: <span className="text-primary">tools.google.com/dlpage/gaoptout</span></li>
                    <li>Facebook Pixel: <span className="text-primary">www.facebook.com/settings?tab=ads</span></li>
                    <li>Digital Advertising Alliance: <span className="text-primary">optout.aboutads.info</span></li>
                  </ul>
                </div>
              </div>
            </section>

            <Separator />

            {/* Impact of Disabling Cookies */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Impact of Disabling Cookies</h2>
              <p className="text-muted-foreground mb-4">
                If you choose to disable cookies, some features of our website may not function properly:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="border-orange-200">
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-2 text-orange-700">Essential Features</h3>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Login and account management</li>
                      <li>• Shopping cart functionality</li>
                      <li>• Checkout process</li>
                      <li>• Security features</li>
                    </ul>
                  </CardContent>
                </Card>
                <Card className="border-blue-200">
                  <CardContent className="p-4">
                    <h3 className="font-semibold mb-2 text-blue-700">Enhanced Features</h3>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Personalized recommendations</li>
                      <li>• Saved preferences</li>
                      <li>• Targeted advertisements</li>
                      <li>• Analytics and improvements</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </section>

            <Separator />

            {/* Updates to This Policy */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Updates to This Policy</h2>
              <p className="text-muted-foreground">
                We may update this Cookie Policy from time to time to reflect changes in our practices or for 
                other operational, legal, or regulatory reasons. We will notify you of any significant changes 
                by posting the new policy on this page and updating the "Last updated" date.
              </p>
            </section>

            <Separator />

            {/* Contact Information */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Contact Us</h2>
              <p className="text-muted-foreground mb-4">
                If you have any questions about our use of cookies or this Cookie Policy, please contact us:
              </p>
              <div className="space-y-2 text-muted-foreground">
                <p><strong>Email:</strong> privacy@{storeName}.com</p>
                <p><strong>Phone:</strong> 1-800-123-4567</p>
                <p><strong>Mail:</strong> Privacy Department, 123 Main Street, City, State 12345</p>
              </div>
              <p className="text-muted-foreground mt-4">
                You can also manage your cookie preferences by visiting our Privacy Center or using the 
                "Cookie Settings" link in our website footer.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
