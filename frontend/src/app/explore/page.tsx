'use client';

import {
  ArrowRight,
  Bookmark,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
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
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';
import { CompanyLogo } from '@/components/ui/CompanyLogo';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { DEMO_COUNTRIES, DEMO_OPPORTUNITIES } from '@/data/demoMarketplace';
import { ApiClientError, apiFetch } from '@/lib/api';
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
    logoUrl?: string | null;
  };
}

const PAGE_SIZE = 12;

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All Categories' },
  { value: 'franchise', label: 'Franchises' },
  { value: 'business_for_sale', label: 'Businesses for Sale' },
  { value: 'joint_venture', label: 'Joint Ventures' },
  { value: 'strategic_partnership', label: 'Strategic Partnerships' },
  { value: 'investment', label: 'Investments' },
];

type SortOption = '' | 'newest' | 'amount_asc' | 'amount_desc';

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: '', label: 'Featured first' },
  { value: 'newest', label: 'Newest first' },
  { value: 'amount_asc', label: 'Amount: low to high' },
  { value: 'amount_desc', label: 'Amount: high to low' },
];

const CURRENCY_OPTIONS = ['INR', 'USD', 'AED', 'SGD', 'GBP', 'EUR', 'CAD', 'AUD'];

/** Amounts in different currencies cannot be compared, so sorting by amount needs one currency. */
function isAmountSort(sort: SortOption): boolean {
  return sort === 'amount_asc' || sort === 'amount_desc';
}

function parseSort(raw: string | null, currency: string): SortOption {
  const sort = SORT_OPTIONS.find((option) => option.value === raw)?.value ?? '';
  return isAmountSort(sort) && !currency ? '' : sort;
}

function parsePositivePage(raw: string | null): { page: number; wasInvalid: boolean } {
  if (raw === null || raw === '') return { page: 1, wasInvalid: false };
  if (!/^\d+$/.test(raw)) return { page: 1, wasInvalid: true };
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed < 1) return { page: 1, wasInvalid: true };
  return { page: parsed, wasInvalid: false };
}

function buildExploreUrl(params: {
  q: string;
  category: string;
  country: string;
  verifiedOnly: boolean;
  page: number;
  currency?: string;
  minFinancialMinor?: string;
  maxFinancialMinor?: string;
  sort?: SortOption;
}): string {
  const qs = new URLSearchParams();
  if (params.q.trim()) qs.set('q', params.q.trim());
  if (params.category && params.category !== 'all') qs.set('category', params.category);
  if (params.country && params.country !== 'All Countries') qs.set('country', params.country);
  if (params.verifiedOnly) qs.set('verifiedOnly', 'true');
  if (params.currency && params.currency.length === 3) {
    qs.set('currency', params.currency.toUpperCase());
    if (params.minFinancialMinor) qs.set('minFinancialMinor', params.minFinancialMinor);
    if (params.maxFinancialMinor) qs.set('maxFinancialMinor', params.maxFinancialMinor);
  }
  if (params.sort) qs.set('sort', params.sort);
  if (params.page > 1) qs.set('page', String(params.page));
  const queryString = qs.toString();
  return queryString ? `/explore?${queryString}` : '/explore';
}

function buildPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p += 1) pages.push(p);
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, token } = useAuth();
  const toast = useToast();

  // Single source of truth: URL search params.
  const urlQuery = searchParams.get('q') ?? '';
  const urlCategory = searchParams.get('category') || searchParams.get('type') || 'all';
  const urlCountry = searchParams.get('country') ?? 'All Countries';
  const urlVerifiedOnly = searchParams.get('verifiedOnly') === 'true';
  const rawCurrency = searchParams.get('currency')?.trim().toUpperCase() || '';
  const urlCurrency = rawCurrency.length === 3 ? rawCurrency : '';
  const urlMinFinancial = urlCurrency ? searchParams.get('minFinancialMinor') ?? '' : '';
  const urlMaxFinancial = urlCurrency ? searchParams.get('maxFinancialMinor') ?? '' : '';
  const urlSort = parseSort(searchParams.get('sort'), urlCurrency);
  const { page: urlPage, wasInvalid: pageWasInvalid } = parsePositivePage(searchParams.get('page'));

  const [queryInput, setQueryInput] = useState(urlQuery);
  const [items, setItems] = useState<LiveOpportunity[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  const requestIdRef = useRef(0);

  // Sync local search input when URL changes (Back/Forward/Reset).
  useEffect(() => {
    setQueryInput(urlQuery);
  }, [urlQuery]);

  // Normalize invalid page numbers in the URL (e.g. ?page=0 or ?page=abc).
  useEffect(() => {
    if (!pageWasInvalid) return;
    router.replace(
      buildExploreUrl({
        q: urlQuery,
        category: urlCategory,
        country: urlCountry,
        verifiedOnly: urlVerifiedOnly,
        page: 1,
        currency: urlCurrency,
        minFinancialMinor: urlMinFinancial,
        maxFinancialMinor: urlMaxFinancial,
        sort: urlSort,
      }),
      { scroll: false }
    );
  }, [
    pageWasInvalid,
    router,
    urlQuery,
    urlCategory,
    urlCountry,
    urlVerifiedOnly,
    urlCurrency,
    urlMinFinancial,
    urlMaxFinancial,
    urlSort,
  ]);

  // Debounce search typing by 300 ms before updating URL (resets to page 1).
  useEffect(() => {
    const trimmedInput = queryInput.trim();
    const trimmedUrl = urlQuery.trim();
    if (trimmedInput === trimmedUrl) return;

    const timer = window.setTimeout(() => {
      router.replace(
        buildExploreUrl({
          q: trimmedInput,
          category: urlCategory,
          country: urlCountry,
          verifiedOnly: urlVerifiedOnly,
          page: 1,
          currency: urlCurrency,
          minFinancialMinor: urlMinFinancial,
          maxFinancialMinor: urlMaxFinancial,
          sort: urlSort,
        }),
        { scroll: false }
      );
    }, 300);

    return () => window.clearTimeout(timer);
  }, [
    queryInput,
    urlQuery,
    urlCategory,
    urlCountry,
    urlVerifiedOnly,
    urlCurrency,
    urlMinFinancial,
    urlMaxFinancial,
    urlSort,
    router,
  ]);

  const updateFilterUrl = useCallback(
    (
      overrides: Partial<{
        category: string;
        country: string;
        verifiedOnly: boolean;
        currency: string;
        sort: SortOption;
      }>
    ) => {
      const currency = overrides.currency ?? urlCurrency;
      // An amount range only makes sense in the currency it was entered in.
      const keepRange = currency === urlCurrency;
      router.replace(
        buildExploreUrl({
          q: queryInput.trim(),
          category: overrides.category ?? urlCategory,
          country: overrides.country ?? urlCountry,
          verifiedOnly: overrides.verifiedOnly ?? urlVerifiedOnly,
          page: 1,
          currency,
          minFinancialMinor: keepRange ? urlMinFinancial : '',
          maxFinancialMinor: keepRange ? urlMaxFinancial : '',
          sort: overrides.sort ?? urlSort,
        }),
        { scroll: false }
      );
    },
    [
      router,
      queryInput,
      urlCategory,
      urlCountry,
      urlVerifiedOnly,
      urlCurrency,
      urlMinFinancial,
      urlMaxFinancial,
      urlSort,
    ]
  );

  const goToPage = useCallback(
    (targetPage: number, mode: 'push' | 'replace' = 'push') => {
      const safePage = Math.max(1, targetPage);
      const nextUrl = buildExploreUrl({
        q: urlQuery,
        category: urlCategory,
        country: urlCountry,
        verifiedOnly: urlVerifiedOnly,
        page: safePage,
        currency: urlCurrency,
        minFinancialMinor: urlMinFinancial,
        maxFinancialMinor: urlMaxFinancial,
        sort: urlSort,
      });
      if (mode === 'replace') {
        router.replace(nextUrl, { scroll: false });
      } else {
        router.push(nextUrl, { scroll: true });
      }
    },
    [
      router,
      urlQuery,
      urlCategory,
      urlCountry,
      urlVerifiedOnly,
      urlCurrency,
      urlMinFinancial,
      urlMaxFinancial,
      urlSort,
    ]
  );

  useEffect(() => {
    const reqId = ++requestIdRef.current;
    const controller = new AbortController();
    setLoading(true);

    const apiParams = new URLSearchParams();
    if (urlQuery.trim()) apiParams.set('q', urlQuery.trim());
    if (urlCategory !== 'all') apiParams.set('type', urlCategory);
    if (urlCountry !== 'All Countries') apiParams.set('country', urlCountry);
    if (urlVerifiedOnly) apiParams.set('verifiedOnly', 'true');
    // Only send financial range params when an explicit ISO currency is present.
    if (urlCurrency) {
      apiParams.set('currency', urlCurrency);
      if (urlMinFinancial) apiParams.set('minFinancialMinor', urlMinFinancial);
      if (urlMaxFinancial) apiParams.set('maxFinancialMinor', urlMaxFinancial);
    }
    if (urlSort) apiParams.set('sort', urlSort);
    apiParams.set('page', String(urlPage));
    apiParams.set('limit', String(PAGE_SIZE));

    let redirectingToValidPage = false;

    apiFetch<{ items: LiveOpportunity[] }>(`/opportunities?${apiParams.toString()}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted || reqId !== requestIdRef.current) return;

        const metaTotal =
          typeof res.meta.total === 'number' && Number.isFinite(res.meta.total)
            ? res.meta.total
            : res.data.items.length;
        const metaTotalPages =
          typeof res.meta.totalPages === 'number' && res.meta.totalPages >= 1
            ? Math.floor(res.meta.totalPages)
            : Math.max(1, Math.ceil(metaTotal / PAGE_SIZE));

        if (urlPage > metaTotalPages) {
          redirectingToValidPage = true;
          goToPage(metaTotalPages, 'replace');
          return;
        }

        setItems(res.data.items);
        setTotalCount(metaTotal);
        setTotalPages(metaTotalPages);
        setUsingFallback(false);
      })
      .catch(() => {
        if (controller.signal.aborted || reqId !== requestIdRef.current) return;

        // Graceful fallback if API server is offline
        const qLower = urlQuery.trim().toLowerCase();
        const filtered = DEMO_OPPORTUNITIES.filter((d) => {
          if (urlCategory !== 'all' && d.category !== urlCategory) return false;
          if (urlCountry !== 'All Countries' && d.country !== urlCountry) return false;
          if (urlCurrency && d.currency !== urlCurrency) return false;
          if (!qLower) return true;
          return (
            d.title.toLowerCase().includes(qLower) ||
            d.shortDescription.toLowerCase().includes(qLower) ||
            d.country.toLowerCase().includes(qLower)
          );
        });
        if (urlSort === 'amount_asc') {
          filtered.sort((x, y) => x.financialMinMinor - y.financialMinMinor);
        } else if (urlSort === 'amount_desc') {
          filtered.sort((x, y) => y.financialMaxMinor - x.financialMaxMinor);
        }
        const fallbackTotalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
        if (urlPage > fallbackTotalPages) {
          redirectingToValidPage = true;
          goToPage(fallbackTotalPages, 'replace');
          return;
        }
        const start = (urlPage - 1) * PAGE_SIZE;
        const fallback = filtered.slice(start, start + PAGE_SIZE).map((d) => ({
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
        setTotalCount(filtered.length);
        setTotalPages(fallbackTotalPages);
        setUsingFallback(true);
      })
      .finally(() => {
        if (
          !redirectingToValidPage &&
          !controller.signal.aborted &&
          reqId === requestIdRef.current
        ) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [
    urlQuery,
    urlCategory,
    urlCountry,
    urlVerifiedOnly,
    urlPage,
    urlCurrency,
    urlMinFinancial,
    urlMaxFinancial,
    urlSort,
    goToPage,
  ]);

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
    if (!compareIds.includes(id) && compareIds.length >= 4) {
      toast.info('You can compare up to 4 listings. Remove one to add another.');
      return;
    }
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const toggleSave = async (id: string) => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`);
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
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Could not save this. Please try again.'
      );
    }
  };

  const handleSortChange = (sort: SortOption) =>
    updateFilterUrl(isAmountSort(sort) && !urlCurrency ? { sort, currency: 'INR' } : { sort });

  const handleCurrencyChange = (currency: string) =>
    updateFilterUrl(!currency && isAmountSort(urlSort) ? { currency, sort: '' } : { currency });

  const handleReset = () => {
    setQueryInput('');
    router.replace('/explore', { scroll: false });
  };

  const pageNumbers = useMemo(
    () => buildPageNumbers(urlPage, totalPages),
    [urlPage, totalPages]
  );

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
                className="inline-flex min-h-[40px] items-center rounded-full bg-royal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-900"
              >
                + Post Opportunity
              </Link>
            )}
            <p className="font-mono text-xs font-semibold text-slate-600">
              {totalCount} {totalCount === 1 ? 'listing' : 'listings'}
            </p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
          <div className="grid gap-3 md:grid-cols-12 lg:items-center">
            <label htmlFor="explore-search" className="relative md:col-span-12 lg:col-span-4">
              <span className="sr-only">Search keyword</span>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <input
                id="explore-search"
                type="search"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Search keyword, city, or sector..."
                className="w-full rounded-xl border border-slate-200 bg-ice-50/50 py-2.5 pl-10 pr-3 text-sm text-navy-900 placeholder:text-slate-500 focus:border-electric-500 focus:bg-white focus:outline-none"
              />
            </label>

            <label htmlFor="explore-category" className="relative md:col-span-4 lg:col-span-3">
              <span className="sr-only">Filter by category</span>
              <Layers
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <select
                id="explore-category"
                value={urlCategory}
                onChange={(e) => updateFilterUrl({ category: e.target.value })}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-ice-50/50 py-2.5 pl-10 pr-4 text-sm text-navy-900 focus:border-electric-500 focus:bg-white focus:outline-none"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label htmlFor="explore-country" className="relative md:col-span-4 lg:col-span-2">
              <span className="sr-only">Filter by country</span>
              <Globe
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                aria-hidden="true"
              />
              <select
                id="explore-country"
                value={urlCountry}
                onChange={(e) => updateFilterUrl({ country: e.target.value })}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-ice-50/50 py-2.5 pl-10 pr-3 text-sm text-navy-900 focus:border-electric-500 focus:bg-white focus:outline-none"
              >
                {DEMO_COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label
              htmlFor="explore-verified"
              className="flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-ice-50/50 px-3 py-2 text-xs font-semibold text-navy-900 md:col-span-3 lg:col-span-2"
            >
              <input
                id="explore-verified"
                type="checkbox"
                checked={urlVerifiedOnly}
                onChange={(e) => updateFilterUrl({ verifiedOnly: e.target.checked })}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              Verified Only
            </label>

            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset filters"
              title="Reset filters"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-navy-900 transition hover:bg-ice-100 md:col-span-1 lg:col-span-1"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span className="md:hidden">Reset filters</span>
            </button>
          </div>
          <div className="mt-3 flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center">
            <label htmlFor="explore-sort" className="flex items-center gap-2 text-sm text-slate-600">
              <span className="w-20 shrink-0 font-semibold text-navy-900 sm:w-auto">Sort by</span>
              <select
                id="explore-sort"
                value={urlSort}
                onChange={(e) => handleSortChange(e.target.value as SortOption)}
                className="min-h-[40px] flex-1 rounded-xl border border-slate-200 bg-ice-50/50 px-3 py-2 text-sm text-navy-900 focus:border-electric-500 focus:bg-white focus:outline-none"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label
              htmlFor="explore-currency"
              className="flex items-center gap-2 text-sm text-slate-600"
            >
              <span className="w-20 shrink-0 font-semibold text-navy-900 sm:w-auto">Currency</span>
              <select
                id="explore-currency"
                value={urlCurrency}
                onChange={(e) => handleCurrencyChange(e.target.value)}
                className="min-h-[40px] flex-1 rounded-xl border border-slate-200 bg-ice-50/50 px-3 py-2 text-sm text-navy-900 focus:border-electric-500 focus:bg-white focus:outline-none"
              >
                <option value="">All currencies</option>
                {(urlCurrency && !CURRENCY_OPTIONS.includes(urlCurrency)
                  ? [...CURRENCY_OPTIONS, urlCurrency]
                  : CURRENCY_OPTIONS
                ).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </label>
            {isAmountSort(urlSort) && (
              <p className="text-sm text-slate-600">
                Showing {urlCurrency} listings only, so that amounts can be compared.
              </p>
            )}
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
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white/80"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center shadow-card">
            <Search className="mx-auto h-10 w-10 text-slate-500" aria-hidden="true" />
            <h2 className="mt-4 font-display text-xl font-bold text-navy-900">
              No opportunities match your filters
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
              Try resetting your filters or broadening your country and category selection.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-6 inline-flex min-h-[40px] items-center gap-2 rounded-full bg-royal-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Filters
            </button>
          </div>
        ) : (
          <>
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
                              className="inline-flex items-center gap-1 rounded-full border border-emerald-400/40 bg-navy-950/60 px-2.5 py-0.5 text-xs font-semibold text-emerald-200"
                            >
                              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                              Verified
                            </span>
                          )}
                          {item.editorialFeatured?.isFeatured && (
                            <span className="rounded-full border border-cyan-300/40 bg-navy-950/60 px-2.5 py-0.5 text-xs font-semibold text-cyan-200">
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
                      <div className="flex items-start gap-3">
                        <CompanyLogo
                          name={item.organizationId?.name ?? item.title}
                          isDemo={isDemoRecord(item)}
                          slug={item.slug}
                          organizationSlug={item.organizationId?.slug}
                          logoUrl={item.organizationId?.logoUrl}
                          confidential={item.confidentialMode}
                        />
                        <h2 className="min-w-0 font-display text-lg font-bold leading-snug text-navy-900">
                          {displayTitle(item.title)}
                        </h2>
                      </div>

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
                        <div className="flex flex-wrap items-center gap-1.5">
                          {!usingFallback && (
                            <>
                              <button
                                type="button"
                                onClick={() => void toggleSave(item._id)}
                                title={isSaved ? 'Remove bookmark' : 'Save opportunity'}
                                className={`inline-flex min-h-[40px] items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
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
                                className={`inline-flex min-h-[40px] items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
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
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-full bg-ice-100 px-3.5 py-1.5 text-xs font-semibold text-royal-600 transition hover:bg-royal-600 hover:text-white"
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

            {totalPages > 1 && (
              <nav
                aria-label="Pagination"
                className="mt-10 flex flex-wrap items-center justify-center gap-2"
              >
                <button
                  type="button"
                  disabled={urlPage <= 1}
                  onClick={() => goToPage(urlPage - 1)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-navy-900 transition hover:border-electric-400 disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Previous
                </button>

                {pageNumbers.map((entry, idx) =>
                  entry === 'ellipsis' ? (
                    <span
                      key={`ellipsis-${idx}`}
                      aria-hidden="true"
                      className="px-2 text-sm text-slate-500"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={entry}
                      type="button"
                      aria-current={entry === urlPage ? 'page' : undefined}
                      aria-label={`Page ${entry}`}
                      onClick={() => goToPage(entry)}
                      className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border px-3 py-2 text-xs font-semibold transition ${
                        entry === urlPage
                          ? 'border-navy-900 bg-navy-900 text-white'
                          : 'border-slate-300 bg-white text-navy-900 hover:border-electric-400'
                      }`}
                    >
                      {entry}
                    </button>
                  )
                )}

                <button
                  type="button"
                  disabled={urlPage >= totalPages}
                  onClick={() => goToPage(urlPage + 1)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-navy-900 transition hover:border-electric-400 disabled:opacity-50"
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </nav>
            )}
          </>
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
          <main className="min-h-screen flex-1 py-14 text-center text-sm text-slate-600">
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
