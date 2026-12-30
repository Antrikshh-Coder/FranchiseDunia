import { ArrowLeft, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';

export const PRIMARY_BUTTON =
  'inline-flex items-center justify-center gap-2 rounded-full bg-royal-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy-900 disabled:opacity-60';
export const SECONDARY_BUTTON =
  'inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-navy-900 hover:border-electric-400';

export function EventPageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <Link
          href="/dashboard"
          className="mb-4 inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-slate-600 hover:text-navy-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to dashboard
        </Link>
        {children}
      </main>
      <Footer />
    </div>
  );
}

export function Gate({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card">
      <ShieldAlert className="mx-auto h-10 w-10 text-royal-600" aria-hidden="true" />
      <h1 className="mt-3 font-display text-xl font-bold text-navy-900">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{text}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}
