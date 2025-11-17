import './globals.css';
import { Metadata } from 'next';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { CartDrawerProvider } from '@/contexts/cart-drawer-context';
import { Toaster } from 'sonner';
import { Bangers, Barlow, Comic_Neue, Inter } from 'next/font/google';
import { WishlistProvider } from '@/components/WishlistProvider';


const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
});

const barlow = Barlow({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-barlow',
});

const comicNeue = Comic_Neue({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-comic-neue',
});

const bangers = Bangers({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-bangers',
});

export const metadata: Metadata = {
  title: 'My Store - Premium eCommerce Experience',
  description:
    'Discover quality products with an exceptional shopping experience. Built with Next.js and Shopify.',
  keywords: 'ecommerce, shopping, products, online store, shopify',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${barlow.variable} ${comicNeue.variable} ${bangers.variable} font-sans`}
      >
        <WishlistProvider>
          <CartDrawerProvider>
            <Navbar />
            <main className="min-h-screen">{children}</main>
            <Footer />
            <Toaster />
          </CartDrawerProvider>
        </WishlistProvider>
      </body>
    </html>
  );
}
