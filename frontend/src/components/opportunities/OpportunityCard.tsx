import {
  ArrowRight,
  Building2,
  Handshake,
  MapPin,
  Store,
  TrendingUp,
  Users,
} from 'lucide-react';
import type { DemoOpportunity } from '@/types/marketplace';

const CATEGORY_ICON_MAP = {
  franchise: Store,
  business_for_sale: Building2,
  joint_venture: Handshake,
  strategic_partnership: Users,
  investment: TrendingUp,
};

const ACCENT_GRADIENTS = {
  royal: 'from-[#0F4EC7] via-[#1D7AFC] to-[#0B1F44]',
  navy: 'from-[#0B1F44] via-[#122D5E] to-[#1E4A94]',
  teal: 'from-[#0D5C75] via-[#0E7490] to-[#0B1F44]',
  indigo: 'from-[#1E3A8A] via-[#2563EB] to-[#0B1F44]',
  sky: 'from-[#0369A1] via-[#1D7AFC] to-[#0B1F44]',
};

interface OpportunityCardProps {
  opportunity: DemoOpportunity;
  onSelect?: (opportunity: DemoOpportunity) => void;
}

export function OpportunityCard({ opportunity, onSelect }: OpportunityCardProps) {
  const Icon = CATEGORY_ICON_MAP[opportunity.category];
  const gradient = ACCENT_GRADIENTS[opportunity.visualAccent];

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-electric-400/60 hover:shadow-card-hover">
      {/* Visual Header */}
      <div className={`relative h-36 bg-gradient-to-br ${gradient} p-5 text-white`}>
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 85% 20%, rgba(125, 211, 252, 0.8) 0%, transparent 55%)',
          }}
        />
        <div className="relative flex items-start justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
            <Icon className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            {opportunity.categoryLabel}
          </span>
          <span className="rounded-full border border-amber-300/40 bg-amber-400/20 px-2.5 py-0.5 text-xs font-semibold text-amber-100">
            Demo Sample
          </span>
        </div>

        <div className="relative mt-6 flex items-center gap-2 text-xs text-slate-100/90">
          <MapPin className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
          <span>
            {opportunity.city}, {opportunity.country}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold leading-snug text-navy-900 group-hover:text-royal-600 transition-colors">
          {opportunity.title}
        </h3>

        <p className="mt-2 font-mono text-xs font-semibold text-royal-600">
          {opportunity.financialLabel}
        </p>

        <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
          {opportunity.shortDescription}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-xs font-medium text-slate-500">Illustrative Listing</span>
          {onSelect ? (
            <button
              type="button"
              onClick={() => onSelect(opportunity)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-ice-100 px-3.5 py-1.5 text-xs font-semibold text-royal-600 transition hover:bg-royal-600 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-500"
            >
              View Details
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <a
              href={`/explore?category=${opportunity.category}&q=${encodeURIComponent(opportunity.title.split(' ')[0])}`}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-ice-100 px-3.5 py-1.5 text-xs font-semibold text-royal-600 transition hover:bg-royal-600 hover:text-white"
            >
              View Details
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
