import type { Metadata } from 'next';
import { Inter, Space_Grotesk, Playfair_Display, Manrope } from 'next/font/google';
import '../styles/globals.css';
import { AuthProvider } from '../context/AuthContext';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-data',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'FranchiseDunia — Where Opportunities Become Businesses',
  description:
    'India-first business opportunity marketplace connecting franchise brands, investors, business sellers, joint venture seekers, and event organizers.',
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
    apple: '/favicon.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`dark ${inter.variable} ${spaceGrotesk.variable} ${playfairDisplay.variable} ${manrope.variable}`}
    >
      <body className="bg-brand-deep font-sans text-slate-100 min-h-screen antialiased selection:bg-brand-gold selection:text-brand-deep">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
