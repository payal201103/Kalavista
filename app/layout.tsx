import { CartDrawerProvider } from '@/contexts/cart-drawer-context';
import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Link from 'next/link';
import { Toaster } from 'sonner';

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
        <nav className="border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <Link href="/" className="text-2xl font-bold">
                My Store
              </Link>
              <div className="flex gap-6">
                <Link href="/products">Products</Link>
                <Link href="/collections">Collections</Link>
                <Link href="/cart">Cart</Link>
                <Link href="/profile">Profile</Link>
                <Link href="/search">Search</Link>
              </div>
            </div>
          </div>
        </nav>
        <main className="min-h-screen">
          {children}
        </main>
        <footer className="border-t mt-12">
          <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <h3 className="font-semibold mb-4">Shop</h3>
                <ul className="space-y-2 text-sm">
                  <li><Link href="/products">All Products</Link></li>
                  <li><Link href="/collections">Collections</Link></li>
                  <li><Link href="/search">Search</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-4">Customer</h3>
                <ul className="space-y-2 text-sm">
                  <li><Link href="/login">Login</Link></li>
                  <li><Link href="/register">Register</Link></li>
                  <li><Link href="/profile">Profile</Link></li>
                  <li><Link href="/orders">Orders</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-4">Support</h3>
                <ul className="space-y-2 text-sm">
                  <li><Link href="/help-center">Help Center</Link></li>
                  <li><Link href="/support">Contact Support</Link></li>
                  <li><Link href="/shipping-info">Shipping Info</Link></li>
                  <li><Link href="/returns-exchanges">Returns</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-4">Legal</h3>
                <ul className="space-y-2 text-sm">
                  <li><Link href="/terms-of-service">Terms</Link></li>
                  <li><Link href="/privacy-policy">Privacy</Link></li>
                  <li><Link href="/cookie-policy">Cookies</Link></li>
                </ul>
              </div>
            </div>
          </div>
        </footer>
        <Toaster />
        </CartDrawerProvider>
      </body>
    </html>
  );
}

