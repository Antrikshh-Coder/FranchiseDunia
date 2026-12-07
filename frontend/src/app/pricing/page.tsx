import { CheckCircle2, Info } from 'lucide-react';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="bg-gradient-to-b from-[#EDF4FD] to-ice-50">
        <Navbar />
      </div>

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            Subscription Billing Pending Later Phase Approval
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
            Freemium & Subscription Model
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
            Public browsing is free. Paid subscription tiers and payment gateway selection are
            planned for a later release phase; no live checkout is active in this build.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-card">
              <h2 className="font-display text-xl font-bold text-navy-900">Free Explorer Tier</h2>
              <p className="mt-1 text-sm text-slate-600">
                Baseline discovery and initial networking allowance (independent of paid billing).
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Unlimited public browsing & filtering
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Save opportunities & RSVP to free events (once auth launches)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  Free baseline quota management
                </li>
              </ul>
              <Link
                href="/explore"
                className="mt-8 inline-flex rounded-full bg-ice-100 px-5 py-2.5 text-sm font-semibold text-royal-600 hover:bg-royal-600 hover:text-white transition"
              >
                Browse Demo Opportunities
              </Link>
            </div>

            <div className="rounded-3xl border border-royal-600/30 bg-gradient-to-br from-navy-950 to-[#122D5E] p-7 text-white shadow-xl">
              <h2 className="font-display text-xl font-bold">Paid Growth Tiers (Planned)</h2>
              <p className="mt-1 text-sm text-slate-300">
                Pricing and payment provider selection awaiting final founder approval (`OD-04` &
                `OD-08`).
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                  Expanded connection & publishing quotas
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                  Organization storefronts & attendee exports
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-cyan-300" aria-hidden="true" />
                  Verification remains strictly admin-reviewed, never sold
                </li>
              </ul>
              <Link
                href="/about"
                className="mt-8 inline-flex rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition"
              >
                Read Platform Roadmap
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
