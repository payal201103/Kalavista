import './globals.css';
import { Metadata } from 'next';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Toaster } from 'sonner';
import { Bangers, Barlow, Comic_Neue, Inter, Roboto } from 'next/font/google';
import { WishlistProvider } from '@/contexts/WishlistContext';
import { CartContext } from '@/contexts/CartContext';
import { CartProvider } from '@/contexts/CartProvider';
import { CartNotificationProvider } from '@/contexts/CartNotificationContext';
import Popup from '@/components/popup';


const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
});

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-roboto',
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
  title: 'Kalavista - Creative DIY Painting Kits for Kids',
  description:
    'Kalavista brings magical DIY painting kits for kids, designed to spark creativity, imagination, and hands-on learning. Discover colourful, fun, and screen-free art experiences for little creators.',
  keywords: 'ecommerce, shopping, products, online store, shopify',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${roboto.variable} ${barlow.variable} ${comicNeue.variable} ${bangers.variable} font-sans`}
      >
        {/* <Popup /> */}
        <WishlistProvider>
          <CartProvider>
            <CartContext>
              <CartNotificationProvider>
                <Navbar />
                <main className="min-h-screen">{children}</main>
                <Footer />
                <Toaster />
              </CartNotificationProvider>
            </CartContext>
          </CartProvider>
        </WishlistProvider>
      </body>
    </html>
  );
}
