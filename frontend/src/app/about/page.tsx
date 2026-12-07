import { ArrowRight, Building2, Compass, Globe, Handshake, ShieldCheck, Users } from 'lucide-react';
import Link from 'next/link';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';

const STAKEHOLDERS = [
  {
    icon: Building2,
    title: 'Franchise Brands & Owners',
    description:
      'Present structured expansion requirements, unit economics, and territory availability to serious franchise candidates worldwide.',
  },
  {
    icon: Compass,
    title: 'Entrepreneurs & Investors',
    description:
      'Compare vetted opportunities across sectors, investment brackets, and geographies from one organised workspace.',
  },
  {
    icon: Handshake,
    title: 'Strategic & JV Partners',
    description:
      'Discover cross-border co-investment, distribution, manufacturing, and operational alliances without noisy cold directories.',
  },
  {
    icon: Users,
    title: 'Exhibition & Event Organisers',
    description:
      'Connect business summits, franchise expos, and investor forums directly with active decision-makers globally.',
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="bg-gradient-to-b from-[#EDF4FD] to-ice-50">
        <Navbar />
      </div>

      <main className="flex-1 py-12 sm:py-16">
        <div className="mx-auto max-w-5xl space-y-10 px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-card sm:p-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ice-100 px-3.5 py-1 text-xs font-semibold text-royal-600">
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              About FranchiseDunia
            </span>
            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              One Organised Global Ecosystem for Business Discovery & Growth
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-700">
              FranchiseDunia brings together franchise opportunities, established businesses for sale,
              joint ventures, strategic partnerships, investment opportunities, and business exhibitions
              inside one unified global marketplace.
            </p>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              <div className="rounded-2xl border border-rose-200/70 bg-rose-50/40 p-5">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-rose-700">
                  The Problem
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  Global business discovery is fragmented across disconnected franchise directories,
                  informal brokerage classifieds, generic social feeds, and standalone expo portals.
                </p>
              </div>
              <div className="rounded-2xl border border-electric-400/30 bg-ice-50 p-5">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-royal-600">
                  Our Vision
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  Create one trusted international destination where business owners, brands, buyers,
                  partners, and investors can evaluate opportunities transparently and connect with confidence.
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
                <h2 className="font-display text-sm font-bold uppercase tracking-wider text-emerald-800">
                  Our Mission
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  Make cross-border business expansion clearer, more structured, and accountable—from
                  initial opportunity comparison through confidential diligence introductions.
                </p>
              </div>
            </div>
          </div>

          <section className="space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-navy-900">Who We Serve</h2>
              <p className="mt-1 text-sm text-slate-600">
                Built to support structured collaboration across every stage of commercial expansion.
              </p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {STAKEHOLDERS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-ice-100 text-royal-600">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-navy-900">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section
            id="verification"
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8"
          >
            <div className="flex items-center gap-2.5 text-royal-600">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-navy-900">
                Verification, Privacy & Governance Policy
              </h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-600">
              <li>
                • <strong>Independent Verification:</strong> Earning a Verified Business status requires
                submission and review of official corporate registration records. Paid plans or
                promotional visibility never purchase verified status.
              </li>
              <li>
                • <strong>Confidential Teaser Protection:</strong> Business sellers can mask sensitive
                legal names, addresses, and financial records publicly until an incoming buyer request
                is approved.
              </li>
              <li>
                • <strong>Informational Marketplace Standard:</strong> FranchiseDunia is an
                informational discovery and networking ecosystem, not a registered broker-dealer or
                investment advisor. Independent legal and financial diligence applies to every transaction.
              </li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-900"
              >
                Explore Opportunities
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:bg-slate-50"
              >
                Submit a Business Enquiry
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
