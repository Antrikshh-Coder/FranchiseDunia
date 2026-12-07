import { ShieldCheck } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="bg-gradient-to-b from-[#EDF4FD] to-ice-50">
        <Navbar />
      </div>

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
            About FranchiseDunia
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-700">
            FranchiseDunia is being built as one organized global business opportunity and networking
            ecosystem connecting franchise brands, investors, entrepreneurs, business owners,
            buyers, joint venture partners, strategic partners, and event organisers.
          </p>

          <section
            id="verification"
            className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8"
          >
            <div className="flex items-center gap-2.5 text-royal-600">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-navy-900">
                Verification & Independence Policy
              </h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
              <li>
                • <strong>Admin-Reviewed Verification:</strong> Business verification requires
                administrator review of submitted documentation. Paid subscriptions or future
                sponsored placements never grant verified status.
              </li>
              <li>
                • <strong>Not Financial Advice or Brokerage:</strong> FranchiseDunia is not a
                registered broker-dealer, investment advisor, or crowdfunding portal. All
                opportunities require independent due diligence.
              </li>
              <li>
                • <strong>Controlled Phased Rollout:</strong> Public discovery and architectural
                foundations launch first, followed by authenticated networking, verification queues,
                and subscription workflows.
              </li>
            </ul>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
