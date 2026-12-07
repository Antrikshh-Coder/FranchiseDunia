import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { ScrollRevealGroup } from '@/components/ui/ScrollReveal';

export function FinalCtaSection() {
  return (
    <section className="px-4 py-16 sm:px-6 lg:px-8">
      <ScrollRevealGroup selector=".cta-reveal" yOffset={26}>
        <div className="cta-reveal relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-[#071530] via-[#0F2F6B] to-[#1C5CE0] animate-gradient-x px-6 py-14 text-center text-white shadow-2xl sm:px-12 sm:py-16">
          {/* Orbiting luminous ambient glow halos */}
          <div
            className="animate-pulse-halo pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-sky-400/20 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="animate-pulse-halo pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/35 bg-white/10 px-4 py-1 text-xs font-semibold text-cyan-300 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
              Global Business Ecosystem
            </span>
            <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Your Next Business Opportunity Starts Here.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
              Browse live verified and sample opportunities today, or register your organization to
              publish franchises, partnerships, and exhibitions globally.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/explore"
                className="group inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-navy-900 shadow-lg transition-all duration-300 hover:-translate-y-0.5 hover:bg-ice-100 hover:shadow-xl"
              >
                Explore Opportunities
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/20"
              >
                List Your Business
              </Link>
            </div>
          </div>
        </div>
      </ScrollRevealGroup>
    </section>
  );
}
