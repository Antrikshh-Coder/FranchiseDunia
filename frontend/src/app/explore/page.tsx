'use client';

import {
  ArrowRight,
  Bookmark,
  CheckSquare,
  Globe,
  Layers,
  MapPin,
  RotateCcw,
  Scale,
  Search,
  ShieldCheck,
  Square,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { useAuth } from '@/context/AuthContext';
import { DEMO_COUNTRIES, DEMO_OPPORTUNITIES } from '@/data/demoMarketplace';
import { apiFetch } from '@/lib/api';
import { formatFinancialRange, formatOpportunityTypeLabel } from '@/lib/formatters';
import { displayTitle, getCategoryTheme, isDemoRecord } from '@/lib/listings';

interface LiveOpportunity {
  _id: string;
  slug: string;
  title: string;
  opportunityType: string;
  sector: string;
  summary: string;
  country: string;
  city: string;
  currency: string;
  financialMinMinor: number;
  financialMaxMinor: number;
  confidentialMode?: boolean;
  verificationStatus: string;
  editorialFeatured?: { isFeatured: boolean };
  isSampleSeed?: boolean;
  organizationId?: {
    _id: string;
    name: string;
    slug: string;
    verificationStatus: string;
  };
}

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All Categories' },
  { value: 'franchise', label: 'Franchises' },
  { value: 'business_for_sale', label: 'Businesses for Sale' },
  { value: 'joint_venture', label: 'Joint Ventures' },
  { value: 'strategic_partnership', label: 'Strategic Partnerships' },
  { value: 'investment', label: 'Investments' },
];

function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, token } = useAuth();

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [country, setCountry] = useState(searchParams.get('country') ?? 'All Countries');
  const [verifiedOnly, setVerifiedOnly] = useState(searchParams.get('verifiedOnly') === 'true');

  const [items, setItems] = useState<LiveOpportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const fetchOpportunities = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (category !== 'all') params.set('type', category);
      if (country !== 'All Countries') params.set('country', country);
      if (verifiedOnly) params.set('verifiedOnly', 'true');

      const res = await apiFetch<{ items: LiveOpportunity[] }>(
        `/opportunities?${params.toString()}`
      );
      setItems(res.data.items);
      setUsingFallback(false);
    } catch {
      // Graceful fallback if API server is offline
      const qLower = query.trim().toLowerCase();
      const fallback = DEMO_OPPORTUNITIES.filter((d) => {
        if (category !== 'all' && d.category !== category) return false;
        if (country !== 'All Countries' && d.country !== country) return false;
        if (!qLower) return true;
        return (
          d.title.toLowerCase().includes(qLower) ||
          d.shortDescription.toLowerCase().includes(qLower) ||
          d.country.toLowerCase().includes(qLower)
        );
      }).map((d) => ({
        _id: d.id,
        slug: d.slug,
        title: d.title,
        opportunityType: d.category,
        sector: d.categoryLabel,
        summary: d.shortDescription,
        country: d.country,
        city: d.city,
        currency: d.currency,
        financialMinMinor: d.financialMinMinor,
        financialMaxMinor: d.financialMaxMinor,
        verificationStatus: 'unverified',
        isSampleSeed: true,
      }));
      setItems(fallback);
      setUsingFallback(true);
    } finally {
      setLoading(false);
    }
  }, [query, category, country, verifiedOnly]);

  useEffect(() => {
    void fetchOpportunities();
  }, [fetchOpportunities]);

  useEffect(() => {
    if (!user) {
      setSavedIds(new Set());
      return;
    }
    apiFetch<{ opportunities: Array<{ _id: string }> }>('/saved', { token })
      .then((res) => {
        setSavedIds(new Set(res.data.opportunities.map((o) => o._id)));
      })
      .catch(() => {});
  }, [user, token]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const toggleSave = async (id: string) => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent('/explore')}`);
      return;
    }
    const alreadySaved = savedIds.has(id);
    try {
      if (alreadySaved) {
        await apiFetch(`/saved/opportunity/${id}`, { method: 'DELETE', token });
        setSavedIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      } else {
        await apiFetch('/saved', {
          method: 'POST',
          token,
          body: JSON.stringify({ targetType: 'opportunity', targetId: id }),
        });
        setSavedIds((prev) => new Set(prev).add(id));
      }
    } catch {
      // Ignore transient error
    }
  };

  const handleReset = () => {
    setQuery('');
    setCategory('all');
    setCountry('All Countries');
    setVerifiedOnly(false);
    router.replace('/explore', { scroll: false });
  };

  return (
    <main className="flex-1 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                usingFallback
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {usingFallback
                ? 'Illustrative Opportunity Preview'
                : 'Global Opportunity Directory'}
            </span>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              Explore Business Opportunities
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              Discover franchises, businesses for sale, joint ventures, and strategic partnerships.
              Select up to 4 opportunities to compare side-by-side.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {user && (
              <Link
                href="/dashboard/listings/new"
                className="rounded-full bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
              >
                + Post Opportunity
              </Link>
            )}
            <p className="font-mono text-xs font-semibold text-slate-600">
              {items.length} {items.length === 1 ? 'listing' : 'listings'}
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="grid gap-3 md:grid-cols-12 md:items-center">
            <label className="relative md:col-span-4">
              <span className="sr-only">Search keyword</span>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search keyword, city, or sector..."
                className="w-full rounded-xl border border-slate-200 bg-ice-50/50 py-2.5 pl-10 pr-3 text-sm text-navy-900 focus:border-electric-500 focus:bg-white focus:outline-none"
              />
            </label>

            <label className="relative md:col-span-3">
              <span className="sr-only">Filter by category</span>
              <Layers
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-ice-50/50 py-2.5 pl-10 pr-4 text-sm text-navy-900 focus:border-electric-500 focus:bg-white focus:outline-none"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="relative md:col-span-2">
              <span className="sr-only">Filter by country</span>
              <Globe
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-ice-50/50 py-2.5 pl-10 pr-3 text-sm text-navy-900 focus:border-electric-500 focus:bg-white focus:outline-none"
              >
                {DEMO_COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-ice-50/50 px-3 py-2.5 text-xs font-semibold text-navy-900 md:col-span-2">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              Verified Only
            </label>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-navy-900 transition hover:bg-ice-100 md:col-span-1"
              title="Reset filters"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Sticky Compare Action Tray */}
        {compareIds.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-electric-400/50 bg-navy-950 px-5 py-3 text-white shadow-lg">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Scale className="h-4 w-4 text-cyan-300" aria-hidden="true" />
              <span>{compareIds.length} selected for side-by-side comparison (max 4)</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="rounded-full border border-white/25 px-3 py-1 text-xs text-slate-200 hover:bg-white/10"
              >
                Clear
              </button>
              <Link
                href={`/compare?ids=${encodeURIComponent(compareIds.join(','))}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-electric-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-cyan-300 hover:text-navy-950"
              >
                Compare Now
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        {/* Loading / Empty / Results */}
        {loading ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white/80"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-card">
            <Search className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
            <h2 className="mt-4 font-display text-xl font-bold text-navy-900">
              No opportunities match your filters
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Try resetting your filters or broadening your country and category selection.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-royal-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const isSelectedCompare = compareIds.includes(item._id);
              const isSaved = savedIds.has(item._id);
              const isVerified = item.verificationStatus === 'verified';
              const theme = getCategoryTheme(item.opportunityType);

              return (
                <article
                  key={item._id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-electric-400/60 hover:shadow-card-hover"
                >
                  <div className="relative flex min-h-[132px] flex-col justify-between overflow-hidden p-5 text-white">
                    <Image
                      src={theme.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover"
                    />
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${theme.overlay}`}
                      aria-hidden="true"
                    />
                    <div className="relative flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                        {formatOpportunityTypeLabel(item.opportunityType)}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {isDemoRecord(item) && <DemoBadge tone="dark" />}
                        {isVerified && (
                          <span
                            title="Admin-reviewed entity verification (not a financial guarantee)"
                            className="inline-flex items-center gap-1 rounded-full bg-navy-950/60 px-2.5 py-0.5 text-xs font-semibold text-emerald-200 border border-emerald-400/40"
                          >
                            <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                            Verified
                          </span>
                        )}
                        {item.editorialFeatured?.isFeatured && (
                          <span className="rounded-full bg-navy-950/60 px-2.5 py-0.5 text-xs font-semibold text-cyan-200 border border-cyan-300/40">
                            Featured
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="relative mt-4 flex items-center gap-1.5 text-xs font-medium text-white">
                      <MapPin className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                      {item.city}, {item.country} • {item.sector}
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-display text-lg font-bold leading-snug text-navy-900">
                      {displayTitle(item.title)}
                    </h2>

                    <p className="mt-2 font-mono text-xs font-semibold text-royal-600">
                      {formatFinancialRange(
                        item.financialMinMinor,
                        item.financialMaxMinor,
                        item.currency
                      )}
                    </p>

                    <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                      {item.summary}
                    </p>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
                      <div className="flex items-center gap-1.5">
                        {!usingFallback && (
                          <>
                            <button
                              type="button"
                              onClick={() => void toggleSave(item._id)}
                              title={isSaved ? 'Remove bookmark' : 'Save opportunity'}
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                                isSaved
                                  ? 'border-royal-600 bg-ice-100 text-royal-600'
                                  : 'border-slate-200 text-slate-600 hover:border-electric-400'
                              }`}
                            >
                              <Bookmark
                                className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`}
                                aria-hidden="true"
                              />
                              {isSaved ? 'Saved' : 'Save'}
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleCompare(item._id)}
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                                isSelectedCompare
                                  ? 'border-navy-900 bg-navy-900 text-white'
                                  : 'border-slate-200 text-slate-600 hover:border-electric-400'
                              }`}
                            >
                              {isSelectedCompare ? (
                                <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Square className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                              Compare
                            </button>
                          </>
                        )}
                      </div>

                      <Link
                        href={`/opportunities/${encodeURIComponent(item.slug)}`}
                        className="inline-flex items-center gap-1 rounded-full bg-ice-100 px-3.5 py-1.5 text-xs font-semibold text-royal-600 transition hover:bg-royal-600 hover:text-white"
                      >
                        Details
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default function ExplorePage() {
  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="bg-gradient-to-b from-[#EDF4FD] to-ice-50">
        <Navbar />
      </div>
      <Suspense
        fallback={
          <main className="flex-1 py-14 text-center text-sm text-slate-600">
            Loading opportunities explorer...
          </main>
        }
      >
        <ExploreContent />
      </Suspense>
      <Footer />
    </div>
  );
}
