'use client';

import { ArrowLeft, Loader2, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { ListingForm } from '@/components/listings/ListingForm';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';
import { useAuth } from '@/context/AuthContext';

export default function NewOpportunityPage() {
  const { user, loading: authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-[#f4f7fb]">
        <Navbar />
        <main className="flex flex-1 items-center justify-center pt-24">
          <Loader2 className="h-6 w-6 animate-spin text-[#1c59df]" aria-label="Loading" />
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col bg-[#f4f7fb]">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-28">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg">
            <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-[#1c59df]" aria-hidden="true" />
            <h1 className="text-xl font-bold text-[#0f2650]">Sign in required</h1>
            <p className="mt-2 text-sm text-slate-600">
              Sign in to create and publish an opportunity listing.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/login?redirect=/dashboard/listings/new"
                className="rounded-full bg-[#1c59df] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700"
              >
                Register
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fb]">
      <Navbar />
      <main className="flex-1 pb-16 pt-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link
              href="/dashboard"
              className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#0f2650]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to dashboard
            </Link>
          </div>
          <ListingForm mode="create" />
        </div>
      </main>
      <Footer />
    </div>
  );
}
