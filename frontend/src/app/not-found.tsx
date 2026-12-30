import { Compass } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';

export const metadata: Metadata = { title: 'Page not found — FranchiseDunia' };

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="max-w-lg text-center">
          <Compass className="mx-auto h-12 w-12 text-electric-500" aria-hidden="true" />
          <p className="mt-4 font-mono text-sm font-semibold text-royal-600">404</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
            We could not find that page
          </h1>
          <p className="mt-3 text-base text-slate-600">
            The link may be old, or the listing may have been closed by its owner.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/explore"
              className="rounded-full bg-royal-600 px-6 py-3 text-sm font-semibold text-white hover:bg-navy-900"
            >
              Browse opportunities
            </Link>
            <Link
              href="/"
              className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-navy-900 hover:border-electric-400"
            >
              Go to homepage
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
