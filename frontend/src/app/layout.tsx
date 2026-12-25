import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'FranchiseDunia — Global Business Opportunity & Networking Ecosystem',
  description:
    'Explore franchise opportunities, businesses for sale, joint ventures, strategic partnerships, investments, and business events — all in one global platform.',
  keywords: [
    'franchise opportunities',
    'businesses for sale',
    'joint ventures',
    'strategic partnerships',
    'investment opportunities',
    'business events',
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen font-sans text-navy-900 antialiased selection:bg-electric-500/20 selection:text-navy-900">
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
