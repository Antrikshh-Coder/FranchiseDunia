'use client';

import { ArrowRight, Building2, CheckCircle2, Handshake, Info, MapPin, Store, TrendingUp, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CompanyLogo } from '@/components/ui/CompanyLogo';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { ScrollRevealGroup } from '@/components/ui/ScrollReveal';
import { DEMO_OPPORTUNITIES } from '@/data/demoMarketplace';
import { apiFetch } from '@/lib/api';
import { formatFinancialRange, formatOpportunityTypeLabel } from '@/lib/formatters';
import { displayTitle, getCategoryTheme, isDemoRecord } from '@/lib/listings';

interface LiveOpportunitySummary {
  _id: string;
  slug: string;
  title: string;
  summary: string;
  opportunityType: string;
  country: string;
  city?: string;
  currency: string;
  financialMinMinor: number;
  financialMaxMinor: number;
  verificationStatus: string;
  isSampleSeed?: boolean;
  confidentialMode?: boolean;
  organizationId?: { name: string; slug: string; logoUrl?: string | null };
}

const CATEGORY_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  franchise: Store,
  business_for_sale: Building2,
  joint_venture: Handshake,
  strategic_partnership: Users,
  investment: TrendingUp,
};

export function FeaturedOpportunitiesSection() {
  const [liveItems, setLiveItems] = useState<LiveOpportunitySummary[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ items: LiveOpportunitySummary[] }>('/opportunities?limit=4')
      .then((res) => {
        if (!cancelled && Array.isArray(res.data.items) && res.data.items.length > 0) {
          setLiveItems(res.data.items);
        }
      })
      .catch(() => {
        // Fallback to static preview cards seamlessly
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const cards =
    liveItems && liveItems.length > 0
      ? liveItems.map((item) => ({
          id: item._id,
          slug: item.slug,
          category: item.opportunityType,
          categoryLabel: formatOpportunityTypeLabel(item.opportunityType),
          title: displayTitle(item.title),
          financialLabel: formatFinancialRange(item.financialMinMinor, item.financialMaxMinor, item.currency),
          city: item.city || '',
          country: item.country,
          summary: item.summary,
          isVerified: item.verificationStatus === 'verified',
          isSampleSeed: isDemoRecord(item),
          brandName: item.organizationId?.name ?? item.title,
          brandSlug: item.organizationId?.slug,
          logoUrl: item.organizationId?.logoUrl,
          confidential: item.confidentialMode,
          href: `/opportunities/${item.slug}`,
        }))
      : DEMO_OPPORTUNITIES.slice(0, 4).map((d) => ({
          id: d.id,
          slug: d.slug,
          category: d.category,
          categoryLabel: d.categoryLabel,
          title: d.title,
          financialLabel: d.financialLabel,
          city: d.city,
          country: d.country,
          summary: d.shortDescription,
          isVerified: false,
          isSampleSeed: true,
          brandName: d.title,
          brandSlug: undefined,
          logoUrl: undefined,
          confidential: false,
          href: `/explore?category=${d.category}`,
        }));

  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-ice-100 px-3 py-1 text-xs font-semibold text-royal-600">
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
              {liveItems ? 'Featured Marketplace Opportunities' : 'Illustrative Opportunity Preview'}
            </span>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
              Featured Opportunities
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              Discover franchise expansions, operating acquisitions, joint ventures, and strategic partnerships across global corridors.
            </p>
          </div>

          <Link
            href="/explore"
            className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 shadow-sm transition-all hover:-translate-y-0.5 hover:border-electric-400 hover:text-royal-600 hover:shadow-md"
          >
            Explore All Opportunities
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>

        <ScrollRevealGroup selector=".featured-opp-card" stagger={0.09} className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => {
            const Icon = CATEGORY_ICON_MAP[card.category] || Store;
            const theme = getCategoryTheme(card.category);
            return (
              <article
                key={card.id}
                className="featured-opp-card group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-card transition-all duration-300 hover:-translate-y-2 hover:border-electric-400/70 hover:shadow-[0_20px_44px_rgba(15,78,199,0.16)]"
              >
                <div className="relative h-36 overflow-hidden p-5 text-white">
                  <Image
                    src={theme.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${theme.overlay}`}
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-cyan-300/20 blur-2xl transition-transform duration-500 group-hover:scale-150"
                    aria-hidden="true"
                  />
                  <div className="relative flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                      <Icon className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                      {card.categoryLabel}
                    </span>
                    <div className="flex flex-col items-end gap-1.5">
                      {card.isSampleSeed && <DemoBadge tone="dark" />}
                      {card.isVerified && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/40 bg-navy-950/60 px-2.5 py-0.5 text-xs font-semibold text-emerald-100">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Verified
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="relative mt-6 flex items-center gap-2 text-xs text-slate-100/90">
                    <MapPin className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
                    <span>
                      {card.city ? `${card.city}, ` : ''}
                      {card.country}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start gap-3">
                    <CompanyLogo
                      name={card.brandName}
                      isDemo={card.isSampleSeed}
                      slug={card.slug}
                      organizationSlug={card.brandSlug}
                      logoUrl={card.logoUrl}
                      confidential={card.confidential}
                    />
                    <h3 className="min-w-0 font-display text-lg font-bold leading-snug text-navy-900 transition-colors group-hover:text-royal-600">
                      {card.title}
                    </h3>
                  </div>
                  <p className="mt-2 font-mono text-xs font-semibold text-royal-600">
                    {card.financialLabel}
                  </p>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3">
                    {card.summary}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs font-medium text-slate-500">
                      {card.isVerified || card.isSampleSeed ? '' : 'Not yet verified'}
                    </span>
                    <Link
                      href={card.href}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-ice-100 px-3.5 py-1.5 text-xs font-semibold text-royal-600 transition-all group-hover:bg-royal-600 group-hover:text-white"
                    >
                      View Details
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </ScrollRevealGroup>
      </div>
    </section>
  );
}
