import {
  Briefcase,
  Building2,
  Calendar,
  ChevronDown,
  Globe,
  Handshake,
  ShieldCheck,
  Store,
  TrendingUp,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { OPPORTUNITY_CATEGORIES } from '@/data/demoMarketplace';
import type { CategoryFilterSlug } from '@/types/marketplace';

const CATEGORY_ICONS: Record<CategoryFilterSlug, typeof Store> = {
  all: Globe,
  franchise: Store,
  business_for_sale: Building2,
  joint_venture: Handshake,
  strategic_partnership: Users,
  investment: TrendingUp,
  events: Calendar,
};

const PLATFORM_HIGHLIGHTS = [
  {
    icon: Briefcase,
    type: 'counter' as const,
    target: 6,
    suffix: ' Verticals',
    label: 'Opportunity Categories',
    iconClass: 'text-[#DCEBFF]',
  },
  {
    icon: Globe,
    type: 'text' as const,
    value: 'Global Reach',
    label: 'Worldwide Markets',
    iconClass: 'text-[#60B8FF]',
  },
  {
    icon: Handshake,
    type: 'text' as const,
    value: 'Direct Access',
    label: 'Business Connections',
    iconClass: 'text-[#93C5FD]',
  },
  {
    icon: ShieldCheck,
    type: 'text' as const,
    value: 'Verified Model',
    label: 'Trusted Governance',
    iconClass: 'text-[#93C5FD]',
  },
];

export function CategoryAndStatsStrip() {
  return (
    <div className="relative z-20 mt-2 sm:mt-3 lg:mt-1">
      {/* Unified Frosted Silver-Ice Horizontal Category Dock */}
      <div className="relative mx-auto max-w-[1340px] px-4 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute -top-[18px] left-1/2 z-30 -translate-x-1/2">
          <a
            href="#project-intro"
            aria-label="Scroll to platform details"
            className="animate-cue-bob pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/60 bg-[#2C528C]/65 text-white shadow-[0_6px_18px_rgba(7,21,48,0.45)] backdrop-blur-md transition hover:scale-110 hover:bg-[#1D7AFC]"
          >
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div
          id="categories-dock"
          className="overflow-hidden rounded-[22px] border border-white/75 shadow-[0_20px_50px_rgba(7,21,48,0.38),inset_0_1px_1px_rgba(255,255,255,0.9)] backdrop-blur-xl"
          style={{
            background:
              'linear-gradient(135deg, rgba(246, 250, 255, 0.84) 0%, rgba(226, 237, 251, 0.72) 55%, rgba(238, 245, 254, 0.78) 100%)',
          }}
        >
          <div className="grid grid-cols-2 divide-y divide-[#0B1F44]/10 sm:grid-cols-3 sm:divide-y-0 lg:grid-cols-6 lg:divide-x">
            {OPPORTUNITY_CATEGORIES.map((category) => {
              const Icon = CATEGORY_ICONS[category.slug];
              return (
                <Link
                  key={category.id}
                  href={category.href}
                  className="group relative flex flex-col items-center px-3 py-3 text-center transition-all duration-300 hover:bg-white/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-500 sm:py-3.5"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-white bg-gradient-to-br from-white via-[#EFF5FD] to-[#C8DDF9] text-[#1047B8] shadow-[0_6px_14px_rgba(15,78,199,0.16),inset_0_1px_0_rgba(255,255,255,1)] transition-all duration-300 group-hover:-translate-y-1 group-hover:scale-110 group-hover:from-[#2563EB] group-hover:to-[#0F4EC7] group-hover:text-white group-hover:shadow-[0_10px_22px_rgba(29,122,252,0.38)]">
                    <Icon className="h-5 w-5 transition-transform duration-300 group-hover:rotate-3" aria-hidden="true" />
                  </span>
                  <span className="mt-2.5 font-display text-[13.5px] font-bold text-[#0B1F44] transition-colors group-hover:text-[#1450C8]">
                    {category.title}
                  </span>
                  <span className="mt-0.5 text-[11px] font-medium text-slate-600">
                    {category.description}
                  </span>
                  <span
                    className="absolute inset-x-6 bottom-0 h-0.5 origin-center scale-x-0 rounded-full bg-gradient-to-r from-[#4DA3FF] to-[#0F4EC7] transition-transform duration-300 group-hover:scale-x-100"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Curved Midnight-Navy Horizon Pillars Strip */}
      <div className="relative mt-2.5">
        <svg
          viewBox="0 0 1440 36"
          preserveAspectRatio="none"
          className="block h-4 w-full sm:h-5"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="fd-wave-fill" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#071636" />
              <stop offset="50%" stopColor="#0C224E" />
              <stop offset="100%" stopColor="#07183B" />
            </linearGradient>
            <linearGradient id="fd-wave-rim" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(125,211,252,0.18)" />
              <stop offset="52%" stopColor="rgba(147,226,255,0.5)" />
              <stop offset="85%" stopColor="rgba(56,189,248,0.85)" />
              <stop offset="100%" stopColor="rgba(56,189,248,0.25)" />
            </linearGradient>
          </defs>
          <path
            d="M0,18 C360,34 1020,34 1440,8 L1440,36 L0,36 Z"
            fill="url(#fd-wave-fill)"
          />
          <path
            d="M0,18 C360,34 1020,34 1440,8"
            fill="none"
            stroke="url(#fd-wave-rim)"
            strokeWidth="2"
          />
        </svg>

        <div
          className="relative -mt-px text-white"
          style={{
            background: 'linear-gradient(90deg, #071636 0%, #0C224E 50%, #07183B 100%)',
          }}
        >
          <div
            className="animate-pulse-halo pointer-events-none absolute bottom-0 right-[6%] h-12 w-96 rounded-full opacity-40 blur-2xl"
            style={{
              background: 'radial-gradient(circle, rgba(56,189,248,0.8) 0%, transparent 70%)',
            }}
            aria-hidden="true"
          />

          <div className="relative mx-auto flex max-w-[1340px] flex-col items-start justify-between gap-4 px-4 pb-4 pt-1 sm:px-6 lg:flex-row lg:items-center lg:px-8">
            <div className="grid w-full grid-cols-2 gap-5 sm:grid-cols-4 lg:w-auto lg:flex-1 lg:gap-8">
              {PLATFORM_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="group flex items-center gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/20 bg-white/[0.06] shadow-inner transition-transform duration-300 group-hover:scale-110 group-hover:border-cyan-300/50">
                      <Icon className={`h-5 w-5 ${item.iconClass}`} aria-hidden="true" />
                    </div>
                    <div>
                      <p className="font-display text-base font-extrabold leading-none tracking-tight text-white sm:text-lg">
                        {item.type === 'counter' ? (
                          <AnimatedCounter target={item.target} suffix={item.suffix} />
                        ) : (
                          item.value
                        )}
                      </p>
                      <p className="mt-1 text-xs font-medium text-slate-300/95">{item.label}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex w-full items-center justify-between border-t border-white/10 pt-3 lg:w-auto lg:justify-end lg:border-t-0 lg:pt-0">
              <p className="font-display text-sm font-medium italic tracking-wide text-slate-100 sm:text-[15px]">
                Connect <span className="mx-2 text-cyan-300">•</span> Collaborate{' '}
                <span className="mx-2 text-cyan-300">•</span> Grow
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
