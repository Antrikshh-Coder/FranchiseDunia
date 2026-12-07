'use client';

import {
  Activity,
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  Eye,
  EyeOff,
  Globe,
  Layers,
  Lock,
  Sparkles,
  Unlock,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { HeroSearchBar } from '@/components/hero/HeroSearchBar';
import { ScrollRevealGroup } from '@/components/ui/ScrollReveal';

type AudienceTab = 'investors' | 'brands' | 'organisers';

const COMMERCE_CORRIDORS = [
  'New York ↔ London',
  'London ↔ Dubai',
  'Dubai ↔ Mumbai',
  'Mumbai ↔ Singapore',
  'Singapore ↔ Tokyo',
  'Toronto ↔ Frankfurt',
  'Singapore ↔ Sydney',
  'London ↔ Johannesburg',
];

const AUDIENCE_VIEWS: Record<
  AudienceTab,
  {
    badge: string;
    title: string;
    summary: string;
    points: string[];
  }
> = {
  investors: {
    badge: 'Investors, Buyers & Partners',
    title: 'Compare Cross-Border Deals Without Fragmented Portals',
    summary:
      'Instead of jumping across separate franchise directories, M&A classifieds, and social feeds, evaluate structured opportunities using consistent currency, category, and regional filters.',
    points: [
      'Public browsing across 6 business verticals with zero login friction',
      'Confidential business-for-sale teasers protecting sensitive deal data',
      'Structured connection requests once authenticated, reducing cold spam',
    ],
  },
  brands: {
    badge: 'Franchise Brands & Business Owners',
    title: 'Present Your Brand With Institutional Credibility',
    summary:
      'Showcase expansion territories, capital requirements, or business exits alongside dedicated organization storefronts and independent admin-reviewed verification.',
    points: [
      'Single multi-role platform for franchising, exits, JVs, and partnerships',
      'Independent Admin Verification strictly separate from paid subscriptions',
      'Controlled private document vault architecture for diligence materials',
    ],
  },
  organisers: {
    badge: 'Exhibition & Event Organisers',
    title: 'Turn Trade Shows & Summits Into Continuous Deal Flow',
    summary:
      'Connect business exhibitions directly to participating brands and global attendees with timezone-aware discovery, free native RSVPs, and external paid ticketing links.',
    points: [
      'Unified discovery linking expos directly to franchise and partner profiles',
      'Privacy-consented attendee lists and virtual join-link access gating',
      'Built on Next.js, TypeScript, Express.js, MongoDB, and Three.js',
    ],
  },
};

export function ProjectIntroSection() {
  const [activeTab, setActiveTab] = useState<AudienceTab>('investors');
  const [confidentialUnlocked, setConfidentialUnlocked] = useState(false);
  const [showHealthJson, setShowHealthJson] = useState(false);
  const [apiPayload, setApiPayload] = useState<Record<string, unknown> | null>(null);
  const [apiHealth, setApiHealth] = useState<'checking' | 'connected' | 'degraded' | 'offline'>(
    'checking'
  );

  useEffect(() => {
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5001/api/v1';
    const controller = new AbortController();

    fetch(`${baseUrl}/health`, { signal: controller.signal })
      .then((res) => res.json())
      .then((json: { success?: boolean; data?: { database?: { status?: string } } }) => {
        setApiPayload(json as Record<string, unknown>);
        if (json?.success && json.data?.database?.status === 'connected') {
          setApiHealth('connected');
        } else if (json?.success) {
          setApiHealth('degraded');
        } else {
          setApiHealth('offline');
        }
      })
      .catch(() => {
        setApiHealth('offline');
      });

    return () => controller.abort();
  }, []);

  const currentView = AUDIENCE_VIEWS[activeTab];

  return (
    <section
      id="project-intro"
      className="relative z-10 border-b border-slate-200/80 bg-gradient-to-b from-ice-50 via-white to-ice-50/40 pb-16 pt-8 sm:pb-20"
    >
      {/* Animated Global Commerce Corridor Marquee */}
      <div className="mb-10 overflow-hidden border-y border-slate-200/70 bg-white/80 py-2.5 backdrop-blur-sm">
        <div className="animate-corridor-marquee items-center gap-8 text-xs font-semibold tracking-wide text-navy-900">
          {[...COMMERCE_CORRIDORS, ...COMMERCE_CORRIDORS].map((corridor, idx) => (
            <span key={`${corridor}-${idx}`} className="inline-flex items-center gap-2.5 px-4">
              <span className="h-1.5 w-1.5 rounded-full bg-electric-500" aria-hidden="true" />
              <span>{corridor}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Quick Global Search Strip + Live Backend Health Inspector */}
        <div className="mb-14 rounded-3xl border border-slate-200/90 bg-white p-4 shadow-glass sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900 sm:text-lg">
                Quick Global Opportunity Search
              </h2>
              <p className="text-xs text-slate-500">
                Filter our demonstration catalog by keyword, opportunity category, or country.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowHealthJson((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-ice-50 px-3.5 py-1.5 text-xs font-semibold text-navy-900 transition hover:border-electric-400"
            >
              <Activity
                className={`h-3.5 w-3.5 ${
                  apiHealth === 'connected'
                    ? 'text-emerald-600'
                    : apiHealth === 'degraded'
                      ? 'text-amber-600'
                      : 'text-slate-400'
                }`}
                aria-hidden="true"
              />
              <span>
                Backend API:{' '}
                {apiHealth === 'connected'
                  ? 'Express + MongoDB Connected'
                  : apiHealth === 'degraded'
                    ? 'Express Online (DB Unconnected)'
                    : apiHealth === 'checking'
                      ? 'Checking...'
                      : 'Offline / Static Preview'}
              </span>
              <span className="text-royal-600">{showHealthJson ? 'Hide' : 'Inspect'}</span>
            </button>
          </div>

          {showHealthJson && (
            <pre className="mt-3 overflow-x-auto rounded-2xl bg-navy-950 p-4 font-mono text-xs text-cyan-200">
              {apiPayload
                ? JSON.stringify(apiPayload, null, 2)
                : 'Backend API unavailable on configured URL. Start backend on port 5001 to inspect live JSON telemetry.'}
            </pre>
          )}

          <HeroSearchBar />
        </div>

        {/* Executive Project Introduction: Problem vs Solution */}
        <ScrollRevealGroup selector=".intro-reveal" stagger={0.1} className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="intro-reveal lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ice-100 px-3.5 py-1 text-xs font-semibold text-royal-600">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Investor & Client Brief
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-navy-900 sm:text-4xl">
              Solving Fragmentation in Global Business Discovery
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Entrepreneurs and investors today rely on disconnected legacy portals—separate sites
              for franchise directories, SME sales, joint ventures, trade expos, and B2B outreach.
              FranchiseDunia unifies all six verticals with structured data and verification-first
              trust.
            </p>

            {/* Problem vs Solution Comparison Box */}
            <div className="mt-6 space-y-3">
              <div className="rounded-2xl border border-rose-200/80 bg-rose-50/50 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                <p className="font-display text-xs font-bold uppercase tracking-wider text-rose-700">
                  The Market Problem
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  Siloed classifieds, unverified spam leads, exposed confidential SME financials, and
                  zero continuity between business expos and deal rooms.
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-200/90 bg-emerald-50/60 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
                <p className="font-display text-xs font-bold uppercase tracking-wider text-emerald-800">
                  The FranchiseDunia Solution
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  One global ecosystem combining public multi-category discovery, confidential
                  teaser gating, admin-reviewed verification, and authenticated networking.
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="group inline-flex items-center gap-2 rounded-full bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-royal-600 hover:shadow-md"
              >
                Platform Vision & Policy
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-electric-400 hover:shadow-sm"
              >
                Business Model
              </Link>
            </div>
          </div>

          {/* Interactive Role Switcher + Real-World Confidentiality & Comparison Sandbox */}
          <div className="intro-reveal space-y-6 lg:col-span-7">
            <div className="rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card sm:p-8">
              <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
                <button
                  type="button"
                  onClick={() => setActiveTab('investors')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    activeTab === 'investors'
                      ? 'bg-royal-600 text-white shadow-sm'
                      : 'bg-ice-50 text-slate-600 hover:bg-ice-100 hover:text-navy-900'
                  }`}
                >
                  <Users className="h-4 w-4" aria-hidden="true" />
                  Investors & Buyers
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('brands')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    activeTab === 'brands'
                      ? 'bg-royal-600 text-white shadow-sm'
                      : 'bg-ice-50 text-slate-600 hover:bg-ice-100 hover:text-navy-900'
                  }`}
                >
                  <Building2 className="h-4 w-4" aria-hidden="true" />
                  Brands & Owners
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('organisers')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    activeTab === 'organisers'
                      ? 'bg-royal-600 text-white shadow-sm'
                      : 'bg-ice-50 text-slate-600 hover:bg-ice-100 hover:text-navy-900'
                  }`}
                >
                  <Layers className="h-4 w-4" aria-hidden="true" />
                  Event Organisers
                </button>
              </div>

              <div key={activeTab} className="animate-tab-enter mt-5">
                <span className="inline-flex rounded-full bg-ice-100 px-3 py-1 text-xs font-semibold text-royal-600">
                  {currentView.badge}
                </span>
                <h3 className="mt-3 font-display text-2xl font-bold text-navy-900">
                  {currentView.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{currentView.summary}</p>

                <ul className="mt-4 space-y-2.5">
                  {currentView.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 rounded-2xl bg-ice-50/70 px-4 py-2.5 text-sm text-navy-900"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Interactive Product Solution Showcase: Confidential M&A Mode + Franchise Comparison */}
            <div className="grid gap-5 sm:grid-cols-2">
              {/* Interactive Confidentiality Teaser Toggle */}
              <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-gradient-to-br from-navy-950 to-[#112A5C] p-5 text-white shadow-lg">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-300">
                      {confidentialUnlocked ? (
                        <Unlock className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Lock className="h-3 w-3" aria-hidden="true" />
                      )}
                      Confidential Deal Protection (Demo)
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfidentialUnlocked((prev) => !prev)}
                      className="inline-flex items-center gap-1 rounded-full bg-electric-500 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-cyan-300 hover:text-navy-950"
                    >
                      {confidentialUnlocked ? (
                        <>
                          <EyeOff className="h-3 w-3" aria-hidden="true" /> Mask
                        </>
                      ) : (
                        <>
                          <Eye className="h-3 w-3" aria-hidden="true" /> Preview Grant
                        </>
                      )}
                    </button>
                  </div>
                  <h4 className="mt-3 font-display text-base font-bold">
                    {confidentialUnlocked
                      ? 'Sample Logistics SaaS Inc. (Authorized View)'
                      : 'Profitable B2B SaaS Platform (Public Teaser)'}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {confidentialUnlocked
                      ? 'Legal name, Austin HQ address, and 60-second signed private diligence PDFs unlock only after seller approval.'
                      : 'Legal identity, street address, and private P&L documents stay isolated in a private bucket until the seller approves access.'}
                  </p>
                </div>
                <div className="mt-4 rounded-xl border border-white/15 bg-white/5 px-3 py-2 font-mono text-[11px] text-cyan-200">
                  {confidentialUnlocked
                    ? 'Doc Access: 60s Signed URL Granted (Sample)'
                    : 'Public API: confidentialDocs[].storageKey stripped'}
                </div>
              </div>

              {/* Structured Franchise Comparison Mini-Matrix */}
              <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-5 shadow-card">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-ice-100 px-2.5 py-1 text-[11px] font-semibold text-royal-600">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Structured Comparison (Sample)
                  </span>
                  <h4 className="mt-3 font-display text-base font-bold text-navy-900">
                    Side-by-Side Franchise Metrics
                  </h4>
                  <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 text-xs">
                    <table className="w-full text-left">
                      <thead className="bg-ice-50 text-slate-600">
                        <tr>
                          <th className="px-2.5 py-1.5 font-semibold">Metric</th>
                          <th className="px-2.5 py-1.5 font-semibold">Coffee (UK)</th>
                          <th className="px-2.5 py-1.5 font-semibold">STEM (CA)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-mono text-[11px] text-navy-900">
                        <tr>
                          <td className="px-2.5 py-1.5 font-sans text-slate-600">Setup Min</td>
                          <td className="px-2.5 py-1.5">£65,000</td>
                          <td className="px-2.5 py-1.5">CA$45,000</td>
                        </tr>
                        <tr>
                          <td className="px-2.5 py-1.5 font-sans text-slate-600">Royalty</td>
                          <td className="px-2.5 py-1.5">6.00%</td>
                          <td className="px-2.5 py-1.5">5.50%</td>
                        </tr>
                        <tr>
                          <td className="px-2.5 py-1.5 font-sans text-slate-600">Trust</td>
                          <td className="px-2.5 py-1.5 font-sans text-amber-700">Demo Sample</td>
                          <td className="px-2.5 py-1.5 font-sans text-amber-700">Demo Sample</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
                <p className="mt-3 flex items-center gap-1 text-[11px] text-slate-500">
                  <Globe className="h-3 w-3 text-electric-500" aria-hidden="true" />
                  Native currencies preserved per listing (never equated blindly).
                </p>
              </div>
            </div>
          </div>
        </ScrollRevealGroup>
      </div>
    </section>
  );
}
