'use client';

import { AlertTriangle, RotateCcw } from 'lucide-react';
import { useEffect } from 'react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-ice-50 px-4 py-20">
      <div className="max-w-lg text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-amber-500" aria-hidden="true" />
        <h1 className="mt-4 font-display text-3xl font-extrabold text-navy-900">
          Something went wrong
        </h1>
        <p className="mt-3 text-base text-slate-600">
          This page did not load properly. Try again, or go back to the homepage.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full bg-royal-600 px-6 py-3 text-sm font-semibold text-white hover:bg-navy-900"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
          {/* A full page load clears whatever state caused the error. */}
          <button
            type="button"
            onClick={() => window.location.assign('/')}
            className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-navy-900 hover:border-electric-400"
          >
            Go to homepage
          </button>
        </div>
      </div>
    </main>
  );
}
