'use client';

import { ArrowLeft, ArrowRight, Scale, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';
import { DEMO_OPPORTUNITIES } from '@/data/demoMarketplace';
import { apiFetch } from '@/lib/api';
import {
  formatBpsAsPercent,
  formatFinancialRange,
  formatMinorCurrency,
  formatOpportunityTypeLabel,
} from '@/lib/formatters';
import { displayTitle } from '@/lib/listings';

interface ComparedOpportunity {
  _id: string;
  slug: string;
  title: string;
  opportunityType: string;
  sector: string;
  country: string;
  city: string;
  currency: string;
  financialMinMinor: number;
  financialMaxMinor: number;
  verificationStatus: string;
  details?: {
    franchiseFeeMinor?: number;
    royaltyBps?: number;
    liquidCapitalMinMinor?: number;
    contractYears?: number;
    supportSummary?: string;
  };
}

function CompareContent() {
  const searchParams = useSearchParams();
  const ids = searchParams.get('ids') || '';
  const [items, setItems] = useState<ComparedOpportunity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ids) {
      setLoading(false);
      return;
    }
    apiFetch<{ items: ComparedOpportunity[] }>(
      `/opportunities/compare?ids=${encodeURIComponent(ids)}`
    )
      .then((res) => setItems(res.data.items))
      .catch(() => {
        const selectedSet = new Set(ids.split(',').map((s) => s.trim()).filter(Boolean));
        const fallback = DEMO_OPPORTUNITIES.filter((d) => selectedSet.has(d.id)).map((d) => ({
          _id: d.id,
          slug: d.slug,
          title: d.title,
          opportunityType: d.category,
          sector: d.categoryLabel,
          country: d.country,
          city: d.city,
          currency: d.currency,
          financialMinMinor: d.financialMinMinor,
          financialMaxMinor: d.financialMaxMinor,
          verificationStatus: 'unverified',
        }));
        setItems(fallback);
      })
      .finally(() => setLoading(false));
  }, [ids]);

  return (
    <main className="flex-1 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/explore"
          className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-royal-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Explore
        </Link>

        <div className="mt-4 flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-ice-100 text-royal-600">
            <Scale className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-3xl font-extrabold text-navy-900">
              Compare Opportunities
            </h1>
            <p className="text-xs text-slate-600">
              Native currencies are displayed transparently per listing — amounts in different
              currencies are never treated as equivalent.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="mt-10 h-64 animate-pulse rounded-3xl bg-white" />
        ) : items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="font-display text-lg font-bold text-navy-900">
              No listings selected for comparison
            </p>
            <Link
              href="/explore"
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white"
            >
              Select Opportunities in Explore
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-card">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-navy-950 text-white">
                <tr>
                  <th className="p-4 font-display text-xs uppercase tracking-wider text-cyan-300">
                    Attribute
                  </th>
                  {items.map((item) => (
                    <th key={item._id} className="p-4 font-display text-sm font-bold">
                      {displayTitle(item.title)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-navy-900">
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Category</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-4">
                      {formatOpportunityTypeLabel(item.opportunityType)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Location & Sector</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-4">
                      {item.city}, {item.country} • {item.sector}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Verification</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-4">
                      {item.verificationStatus === 'verified' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          Verified
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                          {item.verificationStatus}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Capital / Price Range</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-4 font-mono text-xs font-semibold text-royal-600">
                      {formatFinancialRange(
                        item.financialMinMinor,
                        item.financialMaxMinor,
                        item.currency
                      )}{' '}
                      ({item.currency})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Franchise Fee</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-4 font-mono text-xs">
                      {item.details?.franchiseFeeMinor
                        ? formatMinorCurrency(item.details.franchiseFeeMinor, item.currency)
                        : '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Royalty Rate</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-4 font-mono text-xs">
                      {formatBpsAsPercent(item.details?.royaltyBps)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Liquid Capital Min</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-4 font-mono text-xs">
                      {item.details?.liquidCapitalMinMinor
                        ? formatMinorCurrency(item.details.liquidCapitalMinMinor, item.currency)
                        : '—'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600">Action</td>
                  {items.map((item) => (
                    <td key={item._id} className="p-4">
                      <Link
                        href={`/opportunities/${encodeURIComponent(item.slug)}`}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-full bg-ice-100 px-3.5 py-1.5 text-xs font-semibold text-royal-600 hover:bg-royal-600 hover:text-white"
                      >
                        Open Listing
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}

export default function ComparePage() {
  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="bg-gradient-to-b from-[#EDF4FD] to-ice-50">
        <Navbar />
      </div>
      <Suspense fallback={<div className="flex-1 py-14 text-center text-sm">Loading comparison...</div>}>
        <CompareContent />
      </Suspense>
      <Footer />
    </div>
  );
}
