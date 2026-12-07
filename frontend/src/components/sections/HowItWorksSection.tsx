'use client';

import gsap from 'gsap';
import { Compass, FileSearch, Handshake, TrendingUp } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const STEPS = [
  {
    number: '01',
    title: 'Discover opportunities.',
    description:
      'Search and filter franchises, businesses for sale, joint ventures, partnerships, investments, and events across regions.',
    icon: Compass,
  },
  {
    number: '02',
    title: 'Explore business details.',
    description:
      'Review structured opportunity parameters, regional coverage, transparency badges, and event schedules side by side.',
    icon: FileSearch,
  },
  {
    number: '03',
    title: 'Connect with relevant people.',
    description:
      'Authenticate to send structured connection requests directly to verified brands, business owners, investors, and organisers.',
    icon: Handshake,
  },
  {
    number: '04',
    title: 'Build partnerships and grow.',
    description:
      'Collaborate across borders, attend exhibitions, and expand your business network from one organized global hub.',
    icon: TrendingUp,
  },
];

export function HowItWorksSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const el = sectionRef.current;
    let hasAnimated = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAnimated) {
          hasAnimated = true;
          gsap.fromTo(
            el.querySelectorAll('.how-step-card'),
            { y: 22, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.55,
              stagger: 0.11,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
          gsap.fromTo(
            el.querySelectorAll('.how-connector-line'),
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.9,
              ease: 'power2.out',
              clearProps: 'transform',
            }
          );
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  return (
    <section ref={sectionRef} className="relative overflow-hidden bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex rounded-full bg-ice-100 px-3.5 py-1 text-xs font-semibold text-royal-600">
            Simple Ecosystem Workflow
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
            How FranchiseDunia Works
          </h2>
          <p className="mt-3 text-sm text-slate-600 sm:text-base">
            Designed to keep public discovery open while making authenticated business connections
            structured and accountable.
          </p>
        </div>

        <div className="relative mt-12">
          {/* Desktop Animated Flow Connector Line */}
          <div
            className="how-connector-line pointer-events-none absolute left-[12%] right-[12%] top-12 hidden h-0.5 origin-left rounded-full bg-gradient-to-r from-[#4DA3FF]/40 via-[#1D7AFC]/70 to-[#0F4EC7]/40 lg:block"
            aria-hidden="true"
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.number}
                  className="how-step-card group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-ice-50/80 p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-electric-400/70 hover:bg-white hover:shadow-[0_18px_38px_rgba(15,78,199,0.12)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-electric-500 to-royal-600 text-white shadow-md shadow-electric-500/20 transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:shadow-lg group-hover:shadow-electric-500/35">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-2xl font-bold text-slate-300 transition-colors group-hover:text-electric-400">
                      {step.number}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-navy-900 transition-colors group-hover:text-royal-600">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p>
                  <span
                    className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#4DA3FF] to-[#0F4EC7] transition-transform duration-300 group-hover:scale-x-100"
                    aria-hidden="true"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
