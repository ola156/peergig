import type { Metadata } from 'next';
import './globals.css';
import { MarketplaceProvider } from '@/lib/store/marketplace-store';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';

export const metadata: Metadata = {
  title: 'PeerGig — Where Campus Talent Meets Opportunity',
  description:
    'A student-focused freelance marketplace connecting talented university students with clients, businesses, and campus initiatives. Starting at the University of Ibadan, Nigeria.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#F8F7FC] text-[#11112B]">
        <MarketplaceProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <MobileBottomNav />
        </MarketplaceProvider>
      </body>
    </html>
  );
}
