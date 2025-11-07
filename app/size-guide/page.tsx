import { Metadata } from 'next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import { Ruler, User, Shirt, Package } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Size Guide - Shopify eCommerce Template',
  description: 'Find your perfect fit with our comprehensive size guide for clothing, shoes, and accessories.',
  keywords: ['size guide', 'sizing', 'measurements', 'fit guide', 'clothing sizes'],
};

export default function SizeGuidePage() {
  const clothingSizes = {
    women: {
      title: "Women's Clothing",
      headers: ['Size', 'Bust (in)', 'Waist (in)', 'Hips (in)'],
      rows: [
        ['XS', '32-33', '25-26', '35-36'],
        ['S', '34-35', '27-28', '37-38'],
        ['M', '36-37', '29-30', '39-40'],
        ['L', '38-40', '31-33', '41-43'],
        ['XL', '42-44', '35-37', '45-47'],
        ['XXL', '46-48', '39-41', '49-51']
      ]
    },
    men: {
      title: "Men's Clothing",
      headers: ['Size', 'Chest (in)', 'Waist (in)', 'Neck (in)'],
      rows: [
        ['XS', '34-36', '28-30', '14-14.5'],
        ['S', '36-38', '30-32', '15-15.5'],
        ['M', '38-40', '32-34', '16-16.5'],
        ['L', '40-42', '34-36', '17-17.5'],
        ['XL', '42-44', '36-38', '18-18.5'],
        ['XXL', '44-46', '38-40', '19-19.5']
      ]
    }
  };

  const shoeSizes = {
    women: {
      title: "Women's Shoes",
      headers: ['US', 'UK', 'EU', 'Length (in)'],
      rows: [
        ['5', '2.5', '35', '8.5'],
        ['5.5', '3', '35.5', '8.75'],
        ['6', '3.5', '36', '9'],
        ['6.5', '4', '37', '9.25'],
        ['7', '4.5', '37.5', '9.5'],
        ['7.5', '5', '38', '9.75'],
        ['8', '5.5', '38.5', '10'],
        ['8.5', '6', '39', '10.25'],
        ['9', '6.5', '40', '10.5']
      ]
    },
    men: {
      title: "Men's Shoes",
      headers: ['US', 'UK', 'EU', 'Length (in)'],
      rows: [
        ['7', '6', '40', '9.75'],
        ['7.5', '6.5', '40.5', '10'],
        ['8', '7', '41', '10.25'],
        ['8.5', '7.5', '42', '10.5'],
        ['9', '8', '42.5', '10.75'],
        ['9.5', '8.5', '43', '11'],
        ['10', '9', '44', '11.25'],
        ['10.5', '9.5', '44.5', '11.5'],
        ['11', '10', '45', '11.75']
      ]
    }
  };

  const measurementTips = [
    {
      icon: User,
      title: 'Body Measurements',
      description: 'Measure your body, not your clothes. Use a soft measuring tape and measure close to your body without compressing.'
    },
    {
      icon: Shirt,
      title: 'Clothing Fit',
      description: 'For the best fit, compare your measurements to our size chart. When in doubt, size up for comfort.'
    },
    {
      icon: Ruler,
      title: 'Accurate Measuring',
      description: 'Have someone help you measure for the most accurate results. Stand naturally and breathe normally.'
    },
    {
      icon: Package,
      title: 'Size Exchanges',
      description: 'Not sure about sizing? We offer free size exchanges within 30 days of purchase.'
    }
  ];

  const SizeTable = ({ data }: { data: typeof clothingSizes.women }) => (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{data.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                {data.headers.map((header, index) => (
                  <th key={index} className="text-left py-2 px-3 font-semibold">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row, index) => (
                <tr key={index} className="border-b border-gray-100">
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="py-2 px-3 text-sm">
                      {cellIndex === 0 ? (
                        <Badge variant="secondary">{cell}</Badge>
                      ) : (
                        cell
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Size Guide</h1>
          <p className="text-xl text-muted-foreground mb-8">
            Find your perfect fit with our comprehensive sizing information
          </p>
        </div>

        {/* Measurement Tips */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {measurementTips.map((tip, index) => {
            const IconComponent = tip.icon;
            return (
              <Card key={index}>
                <CardContent className="text-center p-6">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <IconComponent className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold mb-2">{tip.title}</h3>
                  <p className="text-sm text-muted-foreground">{tip.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* How to Measure */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="text-2xl">How to Measure</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold mb-4">For Clothing:</h3>
                <ul className="space-y-2 text-sm">
                  <li><strong>Bust/Chest:</strong> Measure around the fullest part of your chest</li>
                  <li><strong>Waist:</strong> Measure around your natural waistline</li>
                  <li><strong>Hips:</strong> Measure around the fullest part of your hips</li>
                  <li><strong>Neck:</strong> Measure around the base of your neck</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-4">For Shoes:</h3>
                <ul className="space-y-2 text-sm">
                  <li><strong>Length:</strong> Measure from heel to longest toe</li>
                  <li><strong>Width:</strong> Measure across the widest part of your foot</li>
                  <li><strong>Best Time:</strong> Measure feet in the evening when they're largest</li>
                  <li><strong>Both Feet:</strong> Measure both feet and use the larger measurement</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Clothing Size Charts */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold mb-8 text-center">Clothing Size Charts</h2>
          <div className="grid lg:grid-cols-2 gap-8">
            <SizeTable data={clothingSizes.women} />
            <SizeTable data={clothingSizes.men} />
          </div>
        </div>

        {/* Shoe Size Charts */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold mb-8 text-center">Shoe Size Charts</h2>
          <div className="grid lg:grid-cols-2 gap-8">
            <SizeTable data={shoeSizes.women} />
            <SizeTable data={shoeSizes.men} />
          </div>
        </div>

        {/* International Sizes */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">International Size Conversion</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-6">
              Our size charts are based on US sizing. Use the tables above for UK and EU conversions, 
              or contact our customer service team for assistance with other international sizing.
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center">
                <h3 className="font-semibold mb-2">🇺🇸 US Sizes</h3>
                <p className="text-sm text-muted-foreground">Standard sizing used throughout our store</p>
              </div>
              <div className="text-center">
                <h3 className="font-semibold mb-2">🇬🇧 UK Sizes</h3>
                <p className="text-sm text-muted-foreground">Converted sizes shown in our charts</p>
              </div>
              <div className="text-center">
                <h3 className="font-semibold mb-2">🇪🇺 EU Sizes</h3>
                <p className="text-sm text-muted-foreground">European sizing conversions available</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Help Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Still Not Sure About Sizing?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold mb-4">Free Size Exchanges</h3>
                <p className="text-muted-foreground mb-4">
                  Not sure about your size? Order your best guess and exchange for free if it doesn't fit perfectly.
                </p>
                <Button asChild variant="outline">
                  <Link href="/returns-exchanges">Learn About Exchanges</Link>
                </Button>
              </div>
              <div>
                <h3 className="font-semibold mb-4">Contact Our Experts</h3>
                <p className="text-muted-foreground mb-4">
                  Our customer service team can help you find the perfect size for any item in our store.
                </p>
                <Button asChild>
                  <Link href="/support">Get Sizing Help</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
