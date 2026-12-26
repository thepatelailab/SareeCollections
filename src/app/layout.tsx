import type { Metadata } from 'next';
import './globals.css';
import { AppProvider } from '@/components/providers/app-provider';
import { CartProvider } from '@/components/providers/cart-provider';
import { Header } from '@/components/header';
import { BottomNav } from '@/components/bottom-nav';
import { Footer } from '@/components/footer';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'My Crochet Hub | Artisan Handcrafted Crochet & Textiles',
  description: 'Discover exquisite handcrafted crochet masterpieces, from luxury home decor to bespoke fashion accessories. Shop handmade crochet gifts in India and support master artisans.',
  keywords: [
    'crochet hub', 
    'handcrafted crochet', 
    'artisan knitting', 
    'handmade home decor', 
    'crochet fashion india', 
    'knitted accessories',
    'Crochet products online India',
    'Handmade crochet gifts India',
    'Crochet shop online India',
    'Indian crochet designs',
    'Handmade crochet accessories India',
    'Crochet gifts for women India',
    'Crochet baby gifts India',
    'Custom handmade gifts India',
    'Buy crochet bags online India',
    'Crochet products made in India'
  ],
  openGraph: {
    title: 'My Crochet Hub | Artisan Handcrafted Crochet India',
    description: 'Boutique collection of heritage crochet and handcrafted textiles made in India.',
    url: 'https://www.mycrochethub.in/',
    siteName: 'My Crochet Hub',
    locale: 'en_IN',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=PT+Sans:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body antialiased" suppressHydrationWarning>
        <FirebaseClientProvider>
          <AppProvider>
            <CartProvider>
              <div className="flex min-h-screen flex-col">
                <Header />
                <main className="flex-1 pb-24 md:pb-0">{children}</main>
                <Footer />
              </div>
              
              <BottomNav />
              
              <Toaster />
            </CartProvider>
          </AppProvider>
        </FirebaseClientProvider>
        <Script 
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
