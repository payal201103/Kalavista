import { Metadata } from 'next';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';


export const metadata: Metadata = {
  title: 'Terms of Service - Kalavista',
  description: 'Terms and conditions for using Kalavista eCommerce website and services.',
  keywords: ['terms of service', 'terms and conditions', 'legal', 'user agreement'],
};

export default function TermsOfServicePage() {
  const lastUpdated = 'July 1, 2025';
  const storeName = 'Kalavista';

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl text-[#B50141] font-bold mb-4">Terms of Service</h1>
        </div>

        <Card>
          <CardContent className="p-8 space-y-8">
            {/* Introduction */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Agreement to Terms</h2>
              <p className="text-muted-foreground">
                By accessing and using this website, you accept and agree to be bound by the terms and provision 
                of this agreement. If you do not agree to abide by the above, please do not use this service.
              </p>
            </section>

            <Separator />

            {/* Definitions */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Definitions</h2>
              <div className="space-y-3">
                <div>
                  <p><strong>"Company"</strong> (referred to as "we", "us", or "our") refers to Kalavista, operator of this website.</p>
                </div>
                <div>
                  <p><strong>"Service"</strong> refers to the website and all related services provided.</p>
                </div>
                <div>
                  <p><strong>"User"</strong> (referred to as "you" or "your") refers to anyone who accesses or uses our service.</p>
                </div>
                <div>
                  <p><strong>"Content"</strong> refers to all information, data, text, software, music, sound, photographs, graphics, video, messages, or other materials.</p>
                </div>
              </div>
            </section>

            <Separator />

            {/* Use License */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Use License</h2>
              <p className="text-muted-foreground mb-4">
                Permission is granted to temporarily access and use this website for personal, non-commercial transitory viewing only. This license includes:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground mb-4">
                <li>Browsing and purchasing products for personal use</li>
                <li>Creating an account to manage orders and preferences</li>
                <li>Accessing customer support and account information</li>
              </ul>
              <p className="text-muted-foreground mb-4">This license does not include:</p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>Modifying or copying the materials</li>
                <li>Using materials for commercial purposes or public display</li>
                <li>Attempting to reverse engineer software or security measures</li>
                <li>Removing copyright or proprietary notations</li>
              </ul>
            </section>

            <Separator />

            {/* User Accounts */}
            <section>
              <h2 className="text-2xl font-bold mb-4">User Accounts</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Account Creation</h3>
                  <p className="text-muted-foreground">
                    You may create an account to access certain features. You are responsible for maintaining 
                    the confidentiality of your account credentials and for all activities under your account.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Account Responsibilities</h3>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>Provide accurate and complete information</li>
                    <li>Maintain the security of your password</li>
                    <li>Notify us immediately of any unauthorized access</li>
                    <li>Accept responsibility for all activities on your account</li>
                  </ul>
                </div>
              </div>
            </section>

            <Separator />

            {/* Orders and Payments */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Orders and Payments</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold mb-2">Order Process</h3>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>All orders are subject to acceptance and availability</li>
                    <li>We reserve the right to refuse or cancel orders</li>
                    <li>Prices are subject to change without notice</li>
                    <li>Order confirmation does not guarantee acceptance</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Payment Terms</h3>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>Payment is due at the time of order</li>
                    <li>We accept major credit cards and other listed payment methods</li>
                    <li>You authorize us to charge the provided payment method</li>
                    <li>All prices include applicable taxes unless otherwise stated</li>
                  </ul>
                </div>
              </div>
            </section>

            <Separator />

            {/* Shipping and Delivery */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Shipping and Delivery</h2>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>Shipping times are estimates and not guaranteed</li>
                <li>Risk of loss passes to you upon delivery to the carrier</li>
                <li>You are responsible for providing accurate shipping information</li>
                <li>Additional charges may apply for remote or special delivery locations</li>
                <li>International orders may be subject to customs duties and taxes</li>
              </ul>
            </section>

            <Separator />

            {/* Returns and Refunds */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Returns and Refunds</h2>
              <p className="text-muted-foreground mb-4">
                <strong>Our Strict No-Return, No-Exchange Policy:</strong> All products are sold as-is with no return or exchange option under any circumstances. 
                This is a final sale policy with no exceptions for personal preference, fit, color, or satisfaction issues.
              </p>
              <p className="text-muted-foreground mb-4">
                <strong>Damage Claims Only Exception:</strong> The only exception to our no-return policy is for products that arrive defective or damaged. 
                Damage claims MUST be supported by clear, unedited video evidence of package opening and product inspection submitted within 48 hours of delivery.
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>All sales are final - no returns accepted</li>
                <li>No exchanges for any reason</li>
                <li>Damage claims require video proof (unedited, continuous recording)</li>
                <li>Video must show unopened package, opening process, and damage</li>
                <li>Claims without video will be automatically rejected</li>
                <li>Valid damage claims processed within 7-10 business days</li>
                <li>See Return & Exchange Policy page for complete details</li>
              </ul>
            </section>

            <Separator />

            {/* Prohibited Uses */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Prohibited Uses</h2>
              <p className="text-muted-foreground mb-4">You may not use our service:</p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>For any unlawful purpose or to solicit others to perform unlawful acts</li>
                <li>To violate any international, federal, provincial, or state regulations, rules, laws, or local ordinances</li>
                <li>To infringe upon or violate our intellectual property rights or the intellectual property rights of others</li>
                <li>To harass, abuse, insult, harm, defame, slander, disparage, intimidate, or discriminate</li>
                <li>To submit false or misleading information</li>
                <li>To upload or transmit viruses or any other type of malicious code</li>
                <li>To collect or track the personal information of others</li>
                <li>To spam, phish, pharm, pretext, spider, crawl, or scrape</li>
                <li>To file fraudulent damage claims or provide false video evidence</li>
              </ul>
            </section>

            <Separator />

            {/* Intellectual Property */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Intellectual Property</h2>
              <p className="text-muted-foreground">
                The service and its original content, features, and functionality are and will remain the 
                exclusive property of the company and its licensors. The service is protected by copyright, 
                trademark, and other laws.
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>All trademarks, service marks, and logos are owned by us or our licensors</li>
                <li>You may not use our trademarks without prior written consent</li>
                <li>Product descriptions and images are protected by copyright</li>
                <li>User-generated content remains your property but grants us license to use</li>
              </ul>
            </section>

            <Separator />

            {/* Limitation of Liability */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Limitation of Liability</h2>
              <p className="text-muted-foreground">
                In no event shall the company, its directors, employees, partners, agents, suppliers, or affiliates 
                be liable for any indirect, incidental, special, consequential, or punitive damages, including 
                without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting 
                from your use of the service.
              </p>
            </section>

            <Separator />

            {/* Disclaimer */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Disclaimer</h2>
              <p className="text-muted-foreground">
                The information on this website is provided on an "as is" basis. To the fullest extent permitted 
                by law, this company excludes all representations, warranties, conditions, and other terms which, 
                but for this exclusion, might have effect in relation to this website.
              </p>
            </section>

            <Separator />

            {/* Governing Law */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Governing Law</h2>
              <p className="text-muted-foreground">
                These terms and conditions are governed by and construed in accordance with the laws of India. 
                You irrevocably submit to the exclusive jurisdiction of the courts located in Noida, Uttar Pradesh, India.
              </p>
            </section>

            <Separator />

            {/* Changes to Terms */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Changes to Terms</h2>
              <p className="text-muted-foreground">
                We reserve the right, at our sole discretion, to modify or replace these Terms at any time. 
                If a revision is material, we will try to provide at least 30 days notice prior to any new 
                terms taking effect. Your continued use of the service after changes become effective constitutes 
                acceptance of the new terms.
              </p>
            </section>

            <Separator />

            {/* Contact Information */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Contact Information</h2>
              <p className="text-muted-foreground mb-4">
                If you have any questions about these Terms of Service, please contact us:
              </p>
              <div className="space-y-2 text-muted-foreground">
                <p><strong>Email:</strong> kalavista.official@gmail.com</p>
                <p><strong>Phone:</strong> +91 7703979811</p>
                <p><strong>Location:</strong> Noida, Uttar Pradesh, India, 201301</p>
              </div>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
