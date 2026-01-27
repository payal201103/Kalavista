import { Metadata } from 'next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import { AlertCircle, Video, Package, CheckCircle, XCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Return & Exchange Policy - Kalavista',
  description: 'Understanding our no-return policy and product damage claim requirements with video documentation.',
  keywords: ['returns policy', 'no returns', 'damage claims', 'video proof', 'defective products'],
};

export default function ReturnsExchangesPage() {
  const videoRequirements = [
    {
      title: 'Continuous Recording',
      description: 'Video must be recorded in one continuous take from package opening to product inspection with NO cuts or edits.',
      icon: Video
    },
    {
      title: 'Clear Documentation',
      description: 'Clearly show the package condition, opening process, and the defect or damage on the product.',
      icon: AlertCircle
    },
    {
      title: 'Timestamp Visibility',
      description: 'Ensure the device timestamp is visible throughout the entire video to establish authenticity.',
      icon: Package
    },
    {
      title: 'Product Inspection',
      description: 'Demonstrate the full extent of the damage or defect by showing all affected areas clearly.',
      icon: CheckCircle
    }
  ];

  const claimProcess = [
    {
      step: 1,
      title: 'Record Video Evidence',
      description: 'Upon receiving your package, immediately record an unedited, continuous video showing the package opening and product condition.'
    },
    {
      step: 2,
      title: 'Document the Damage',
      description: 'Clearly film all defective or damaged areas. The video must show the unboxing process without any cuts or edits.'
    },
    {
      step: 3,
      title: 'Submit Within 48 Hours',
      description: 'Email your video evidence along with your order number and detailed description of the issue within 48 hours of delivery.'
    },
    {
      step: 4,
      title: 'Review & Resolution',
      description: 'Our team will review your video evidence. Valid claims will receive a replacement or refund within 7-10 business days.'
    }
  ];

  const acceptableDamage = [
    'Product arrived broken or shattered',
    'Product arrived with manufacturing defects',
    'Product components missing from factory packaging',
    'Product damaged during transit despite proper packaging',
    'Product does not match the listed description or specifications'
  ];

  const unacceptableClaims = [
    'Customer-caused damage or misuse',
    'Damage from improper handling after delivery',
    'Claims without video evidence',
    'Claims submitted after 48 hours of delivery',
    'Edited or partially recorded videos',
    'Products opened and used before filing claim',
    'Vague descriptions without clear visual evidence'
  ];

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Return & Exchange Policy</h1>
          <div className="flex flex-wrap gap-3 mb-6">
            <Badge variant="destructive" className="text-base px-4 py-2">
              No Returns
            </Badge>
            <Badge variant="destructive" className="text-base px-4 py-2">
              No Exchanges
            </Badge>
            <Badge variant="secondary" className="text-base px-4 py-2">
              Video Proof Required
            </Badge>
          </div>
          <p className="text-lg text-muted-foreground">
            All sales are final. Exceptions made only for defective or damaged products with verified video evidence.
          </p>
        </div>

        {/* Important Notice */}
        <Card className="border-red-200 bg-red-50 dark:bg-red-950 mb-8">
          <CardContent className="pt-6 flex gap-4">
            <AlertCircle className="h-6 w-6 text-red-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-semibold text-red-900 dark:text-red-100 mb-2">Important Policy Notice</h3>
              <p className="text-red-800 dark:text-red-200 text-sm">
                Our store operates under a strict no-return, no-exchange policy for all products under normal circumstances. 
                We will only accept damage or defect claims accompanied by clear, unedited video evidence of package opening and product inspection. 
                Claims without proper video documentation will be rejected automatically.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Core Policy */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Core Policy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <XCircle className="h-5 w-5 text-red-600" />
                No Returns Policy
              </h3>
              <p className="text-muted-foreground mb-4">
                All products are sold as-is with no return option under any circumstances, including:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>Change of mind or customer preference</li>
                <li>Product color, size, or fit issues</li>
                <li>General dissatisfaction with the purchase</li>
                <li>Items that were used, worn, or tested</li>
                <li>Products opened and found unsuitable</li>
              </ul>
            </div>

            <Separator />

            <div>
              <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
                <XCircle className="h-5 w-5 text-red-600" />
                No Exchanges Policy
              </h3>
              <p className="text-muted-foreground mb-4">
                We do not offer exchanges for any reason, including:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>Size or color exchanges</li>
                <li>Product upgrades or downgrades</li>
                <li>Replacements for personal preference reasons</li>
                <li>Items that don't meet expectations</li>
              </ul>
              <p className="text-muted-foreground mt-4 text-sm italic">
                The only exception is a one-time replacement for verified defective or damaged products.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Defective/Damaged Product Claims */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Defective or Damaged Product Claims</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
              <p className="text-blue-900 dark:text-blue-100 text-sm">
                We stand behind the quality of our products. If you receive a damaged or defective item, 
                we will resolve it <strong>only if you provide clear video evidence</strong> of the damage from package opening.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">What Qualifies as Damage or Defect:</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="border-l-4 border-green-500 pl-4">
                  <h4 className="font-medium text-green-700 mb-3">✓ Acceptable Claims</h4>
                  <ul className="space-y-2">
                    {acceptableDamage.map((item, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground flex gap-2">
                        <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="border-l-4 border-red-500 pl-4">
                  <h4 className="font-medium text-red-700 mb-3">✗ Non-Acceptable Claims</h4>
                  <ul className="space-y-2">
                    {unacceptableClaims.map((item, idx) => (
                      <li key={idx} className="text-sm text-muted-foreground flex gap-2">
                        <XCircle className="h-4 w-4 text-red-600 flex-shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Video Documentation Requirements */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Video Documentation Requirements</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 p-4 rounded-lg mb-6">
              <p className="text-amber-900 dark:text-amber-100 font-semibold text-sm">
                ⚠️ <strong>CRITICAL:</strong> Without proper video evidence, all damage and defect claims will be automatically rejected.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {videoRequirements.map((req, index) => {
                const IconComponent = req.icon;
                return (
                  <Card key={index} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3 mb-2">
                        <IconComponent className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                        <h4 className="font-semibold">{req.title}</h4>
                      </div>
                      <p className="text-sm text-muted-foreground">{req.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Separator className="my-6" />

            <div>
              <h3 className="font-semibold mb-4">Specific Video Requirements:</h3>
              <ul className="space-y-3">
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600 flex-shrink-0">1.</span>
                  <span className="text-muted-foreground"><strong>Unedited & Uncut:</strong> The entire video must be one continuous recording with no cuts, pauses, or edits.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600 flex-shrink-0">2.</span>
                  <span className="text-muted-foreground"><strong>Visible Timestamp:</strong> Your device's date and time stamp must be visible throughout the entire video.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600 flex-shrink-0">3.</span>
                  <span className="text-muted-foreground"><strong>Start with Unopened Package:</strong> Begin filming before opening the package to show its condition upon arrival.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600 flex-shrink-0">4.</span>
                  <span className="text-muted-foreground"><strong>Careful Opening:</strong> Slowly and carefully open the package while filming to demonstrate how the damage occurred.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600 flex-shrink-0">5.</span>
                  <span className="text-muted-foreground"><strong>Clear Damage Display:</strong> Show all defective or damaged areas clearly from multiple angles.</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-600 flex-shrink-0">6.</span>
                  <span className="text-muted-foreground"><strong>High Quality:</strong> Video must be clear and in good lighting. Blurry or dark videos will not be accepted.</span>
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Claim Process */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">How to File a Damage Claim</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              {claimProcess.map((item, index) => (
                <div key={index} className="relative">
                  <div className="absolute -left-8 w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full items-center justify-center font-bold text-blue-600 text-xl hidden md:flex">
                    {item.step}
                  </div>
                  <Card className="md:ml-4">
                    <CardContent className="p-4">
                      <Badge className="mb-3">{item.step}</Badge>
                      <h3 className="font-semibold mb-2">{item.title}</h3>
                      <p className="text-sm text-muted-foreground">{item.description}</p>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>

            <Separator className="my-6" />

            <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
              <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2">Submission Details:</h4>
              <ul className="text-sm text-green-800 dark:text-green-200 space-y-1">
                <li>• <strong>Email To:</strong> kalavista.official@gmail.com</li>
                <li>• <strong>Subject Line:</strong> "Damage Claim - Order #[Your Order Number]"</li>
                <li>• <strong>Time Limit:</strong> Must be submitted within 48 hours of delivery</li>
                <li>• <strong>Include:</strong> Order number, order date, and detailed description of the issue</li>
                <li>• <strong>Video Format:</strong> MP4, MOV, or AVI (max 500MB)</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Resolution & Timeline */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Resolution & Timeline</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-3">Upon Approval of Valid Claim:</h3>
              <div className="space-y-3">
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm"><strong>Days 1-3:</strong> We review your submitted video evidence and documentation.</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm"><strong>Days 4-7:</strong> After approval, we send a replacement product or issue a refund to your original payment method.</p>
                </div>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm"><strong>Days 8-10:</strong> Replacement arrives or refund appears in your account (credit card refunds may take 3-5 additional business days).</p>
                </div>
              </div>
            </div>

            <Separator />

            <div>
              <h3 className="font-semibold mb-3">If Claim is Rejected:</h3>
              <p className="text-muted-foreground text-sm">
                If your claim does not meet our requirements, you will receive a notification explaining the reason for rejection. 
                No refund or replacement will be issued. You may resubmit with proper video evidence if the original submission was incomplete.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Important Disclaimers */}
        <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950 mb-8">
          <CardHeader>
            <CardTitle className="text-xl text-orange-900 dark:text-orange-100">Important Disclaimers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-orange-900 dark:text-orange-100 text-sm">
            <ul className="space-y-2 list-disc list-inside">
              <li>We reserve the right to reject any claims that appear fraudulent or lack clear evidence.</li>
              <li>Video evidence must clearly show the product condition before use or handling.</li>
              <li>Claims submitted without video or with edited footage will be denied automatically.</li>
              <li>Customers who abuse the claim process may be permanently banned from filing future claims.</li>
              <li>This policy does not override consumer protection laws applicable in your jurisdiction.</li>
              <li>All decisions regarding claim approval are final and non-negotiable.</li>
            </ul>
          </CardContent>
        </Card>

        {/* Contact & Support */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Questions About This Policy?</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-6">
              If you have any questions about our return, exchange, or damage claim policy, please contact our customer service team.
            </p>
            <div className="space-y-3 mb-6">
              <div>
                <p className="font-semibold">Email Support</p>
                <p className="text-muted-foreground text-sm">kalavista.official@gmail.com</p>
                <p className="text-xs text-muted-foreground">Response within 24 hours</p>
              </div>
              <div>
                <p className="font-semibold">Damage Claims</p>
                <p className="text-muted-foreground text-sm">claims@kalavista.official@gmail.com</p>
                <p className="text-xs text-muted-foreground">Submit video evidence here</p>
              </div>
            </div>
            <Button asChild>
              <Link href="/support">Contact Us</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
