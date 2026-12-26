'use client';

import { AlertTriangle, ArrowLeft, Loader2, ShieldAlert } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Footer } from '@/components/layout/Footer';
import { ListingForm, type EditableOpportunity } from '@/components/listings/ListingForm';
import { Navbar } from '@/components/navigation/Navbar';
import { ComingSoonPanel } from '@/components/ui/ComingSoonPanel';
import { useAuth } from '@/context/AuthContext';
import { isFeatureEnabled } from '@/lib/features';
import { ApiClientError, apiFetch } from '@/lib/api';

export default function EditOpportunityPage() {
  return isFeatureEnabled('listingManagement') ? <EditOpportunity /> : <EditUnavailable />;
}

function EditUnavailable() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fb]">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-28">
        <ComingSoonPanel
          title="Listing edits are coming soon"
          message="You cannot change a submitted listing online yet. Contact us if something in it needs correcting."
          primary={{ href: '/dashboard', label: 'Back to dashboard' }}
          secondary={{ href: '/contact', label: 'Contact us' }}
        />
      </main>
      <Footer />
    </div>
  );
}

function EditOpportunity() {
  const params = useParams<{ id: string }>();
  const listingId = params?.id ?? '';
  const { user, token, loading: authLoading } = useAuth();

  const [listing, setListing] = useState<EditableOpportunity | null>(null);
  const [loadingListing, setLoadingListing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadListing = useCallback(async () => {
    if (!user || !listingId) return;
    setLoadingListing(true);
    setErrorMessage(null);
    try {
      const res = await apiFetch<{ items: EditableOpportunity[] }>('/opportunities/mine', {
        token,
      });
      const match = res.data.items.find((item) => item._id === listingId) ?? null;
      if (!match) {
        setErrorMessage('Listing not found in your account.');
      }
      setListing(match);
    } catch (err) {
      setErrorMessage(
        err instanceof ApiClientError
          ? err.message
          : 'Could not load this listing. Check your connection and try again.'
      );
    } finally {
      setLoadingListing(false);
    }
  }, [user, token, listingId]);

  useEffect(() => {
    if (user) {
      void loadListing();
    }
  }, [user, loadListing]);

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

          {authLoading || loadingListing ? (
            <div className="flex h-64 items-center justify-center rounded-3xl border border-slate-200 bg-white text-sm text-slate-600 shadow-card">
              <Loader2 className="mr-2.5 h-5 w-5 animate-spin text-royal-600" aria-hidden="true" />
              Loading listing details...
            </div>
          ) : !user ? (
            <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg">
              <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-royal-600" aria-hidden="true" />
              <h1 className="text-xl font-bold text-navy-900">Sign in required</h1>
              <p className="mt-2 text-sm text-slate-600">
                Sign in to edit your opportunity listing.
              </p>
              <div className="mt-6 flex justify-center gap-3">
                <Link
                  href={`/login?redirect=${encodeURIComponent(`/dashboard/listings/${listingId}/edit`)}`}
                  className="rounded-full bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white"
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
          ) : errorMessage || !listing ? (
            <div className="mx-auto max-w-lg rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-card">
              <AlertTriangle className="mx-auto h-10 w-10 text-rose-600" aria-hidden="true" />
              <h1 className="mt-3 font-display text-xl font-bold text-navy-900">
                Could not open listing
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                {errorMessage || 'Listing not found.'}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => void loadListing()}
                  className="rounded-full bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
                >
                  Try again
                </button>
                <Link
                  href="/dashboard"
                  className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900"
                >
                  Back to dashboard
                </Link>
              </div>
            </div>
          ) : listing.status === 'archived' ? (
            <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card">
              <h1 className="font-display text-xl font-bold text-navy-900">Listing is archived</h1>
              <p className="mt-2 text-sm text-slate-600">
                Archived listings can no longer be edited. Create a new listing if you want to publish this opportunity again.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  href="/dashboard/listings/new"
                  className="rounded-full bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Create listing
                </Link>
                <Link
                  href="/dashboard"
                  className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900"
                >
                  Back to dashboard
                </Link>
              </div>
            </div>
          ) : (
            <ListingForm mode="edit" initialData={listing} />
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
