import { CheckCircle2, Info, Sparkles } from 'lucide-react';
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
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ice-100 px-3.5 py-1 text-xs font-semibold text-royal-600">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            Transparent Ecosystem Access
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
            Membership & Commercial Model
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
            Public opportunity discovery is always open and free. Paid growth subscriptions,
            enhanced listing visibility, and enterprise business tools are scheduled for upcoming
            commercial activation.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-card">
              <div>
                <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Available Now
                </span>
                <h2 className="mt-3 font-display text-2xl font-bold text-navy-900">
                  Free Membership
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Designed for entrepreneurs, investors, and founders evaluating opportunities across global markets.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-slate-700">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    Public browsing, industry filters, and side-by-side comparison
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    Save opportunities and RSVP to free global business events
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    Publish initial listings and initiate structured partner introductions
                  </li>
                </ul>
              </div>
              <Link
                href="/register"
                className="mt-8 inline-flex justify-center rounded-full bg-royal-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-navy-900"
              >
                Create Free Account
              </Link>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-royal-600/30 bg-gradient-to-br from-navy-950 to-[#122D5E] p-7 text-white shadow-xl">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/30 bg-white/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Upcoming Commercial Tiers
                </span>
                <h2 className="mt-3 font-display text-2xl font-bold">
                  Premium Brand & Partner Plans
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Commercial pricing schedules are in preparation and no live payment checkout is active yet.
                </p>
                <ul className="mt-6 space-y-3 text-sm text-slate-200">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                    Expanded publishing capacity and elevated monthly networking allowances
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                    Enhanced brand showcase tools and event promotion visibility
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                    Verification remains strictly merit-reviewed and never sold
                  </li>
                </ul>
              </div>
              <Link
                href="/contact"
                className="mt-8 inline-flex justify-center rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                Request Partnership Information
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
