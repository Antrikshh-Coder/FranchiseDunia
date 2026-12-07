import {
  Building2,
  Compass,
  Globe,
  Layers,
  Network,
  ShieldCheck,
} from 'lucide-react';
import { ScrollRevealGroup } from '@/components/ui/ScrollReveal';

const BENEFITS = [
  {
    icon: Globe,
    title: 'Global opportunity discovery',
    description:
      'Structured multi-country and multi-currency discovery built from day one for cross-border founders, brands, and buyers.',
  },
  {
    icon: Layers,
    title: 'Multiple business categories',
    description:
      'Franchises, businesses for sale, joint ventures, strategic partnerships, investments, and expos unified under one roof.',
  },
  {
    icon: Network,
    title: 'Business networking',
    description:
      'Authenticated, structured connection requests keep outreach relevant and accountable across multi-role members.',
  },
  {
    icon: Building2,
    title: 'Organisation profiles',
    description:
      'Dedicated storefronts showcase company background, territories, published listings, and event participation.',
  },
  {
    icon: ShieldCheck,
    title: 'Opportunity verification',
    description:
      'Administrator-reviewed business verification stays strictly independent of paid subscriptions or future promotion.',
  },
  {
    icon: Compass,
    title: 'Centralised discovery',
    description:
      'Replace fragmented classifieds and disconnected directories with one consistent comparison and networking workflow.',
  },
];

export function WhyFranchiseDuniaSection() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex rounded-full bg-ice-100 px-3.5 py-1 text-xs font-semibold text-royal-600">
            Built for Serious Business Discovery
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
            Why FranchiseDunia
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Every architectural decision prioritizes clarity, trust boundaries, and global
            accessibility.
          </p>
        </div>

        <ScrollRevealGroup selector=".why-benefit-card" stagger={0.08} className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((benefit) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="why-benefit-card group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-ice-50/70 p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-electric-400/70 hover:bg-white hover:shadow-[0_18px_40px_rgba(15,78,199,0.12)]"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-royal-600/10 text-royal-600 transition-all duration-300 group-hover:scale-110 group-hover:bg-gradient-to-br group-hover:from-[#2563EB] group-hover:to-[#0F4EC7] group-hover:text-white group-hover:shadow-md">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-navy-900 transition-colors group-hover:text-royal-600">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{benefit.description}</p>
                <span
                  className="pointer-events-none absolute -right-10 -top-10 h-24 w-24 rounded-full bg-electric-400/10 blur-xl transition-transform duration-500 group-hover:scale-150"
                  aria-hidden="true"
                />
              </div>
            );
          })}
        </ScrollRevealGroup>
      </div>
    </section>
  );
}
