import { CartDrawerProvider } from '@/contexts/cart-drawer-context';
import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Link from 'next/link';
import { Toaster } from 'sonner';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'My Store - Premium eCommerce Experience',
  description: 'Discover quality products with an exceptional shopping experience. Built with Next.js and Shopify.',
  keywords: 'ecommerce, shopping, products, online store, shopify',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <CartDrawerProvider>
          <Navbar />
          <main className="min-h-screen">
            {children}
          </main>
          <Footer />
          <Toaster />
        </CartDrawerProvider>
      </body>
    </html>
  );
}

