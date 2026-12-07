'use client';

import gsap from 'gsap';
import {
  ArrowRight,
  CheckCircle2,
  Database,
  Globe,
  Layers,
  Play,
  ShieldCheck,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { HeroGlobeStage } from '@/components/3d/HeroGlobeStage';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { CinematicSkyline } from './CinematicSkyline';
import { FloatingOpportunityCards } from './FloatingOpportunityCards';

interface HeroSectionProps {
  children?: ReactNode;
}

export function HeroSection({ children }: HeroSectionProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const leftColRef = useRef<HTMLDivElement>(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || !leftColRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.hero-stagger',
        { y: 16, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.09,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, leftColRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden pt-20 sm:pt-22 lg:pt-24">
      <CinematicSkyline />

      {/* Main Split Hero Content centered vertically inside top waterfront stage */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1340px] flex-1 items-center px-4 pb-2 pt-2 sm:px-6 lg:px-8">
        <div className="grid w-full items-center gap-6 lg:grid-cols-12 lg:gap-4">
          {/* Left Column: Exact Reference Badge, 2-Line Headline, Description & CTAs */}
          <div ref={leftColRef} className="lg:col-span-5 xl:col-span-5">
            <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/80 px-4 py-1.5 shadow-[0_6px_20px_rgba(11,31,68,0.08)] backdrop-blur-md">
              <Globe className="h-4 w-4 text-[#1450C8]" aria-hidden="true" />
              <span className="text-xs font-semibold tracking-wide text-[#0B1F44]">
                Global Business Ecosystem
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
            </div>

            <h1 className="hero-stagger mt-5 font-display text-[36px] font-extrabold leading-[1.06] tracking-tight text-[#0B1F44] sm:text-[46px] lg:text-[46px] xl:text-[54px]">
              <span className="sm:whitespace-nowrap">Discover Opportunities.</span>
              <br />
              Build Your{' '}
              <span className="relative inline-block text-[#1D7AFC]">
                Future.
                <svg
                  viewBox="0 0 180 14"
                  className="absolute -bottom-1.5 left-0 w-full text-[#1D7AFC]"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 10.5C45 3.5 118 2.5 177 8.5"
                    stroke="currentColor"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="hero-stagger mt-5 max-w-[440px] text-[15px] leading-relaxed text-[#2C3E5D] sm:text-[16px]">
              Explore franchise opportunities, businesses for sale, investments, and strategic
              partnerships — all in one global platform.
            </p>

            <div className="hero-stagger mt-7 flex flex-wrap items-center gap-5">
              <Link
                href="/explore"
                className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#0E43B3] via-[#1D5EE6] to-[#082257] animate-gradient-x px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_28px_rgba(15,78,199,0.35)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(29,122,252,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-500"
              >
                Explore Opportunities
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={() => setVideoModalOpen(true)}
                className="group inline-flex items-center gap-3 text-sm font-semibold text-[#0B1F44] transition hover:text-[#1450C8] focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-500"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0B1F44]/40 bg-white/55 text-[#0B1F44] shadow-sm backdrop-blur-sm transition-transform group-hover:scale-105 group-hover:border-[#1450C8] group-hover:bg-white group-hover:text-[#1450C8]">
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
                </span>
                Watch Video
              </button>
            </div>
          </div>

          {/* Right Column: Interactive 3D Earth on Holographic Pedestal + 4 Perspective Floating Cards */}
          <div className="relative lg:col-span-7 xl:col-span-7">
            <div className="relative mx-auto max-w-[660px]">
              <HeroGlobeStage />
              <FloatingOpportunityCards />
            </div>
          </div>
        </div>
      </div>

      {/* Unified Category Glass Dock & Curved Midnight-Navy Wave Bar */}
      {children}

      {/* Interactive Investor & Platform Pitch Modal */}
      {videoModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="walkthrough-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/75 p-4 backdrop-blur-sm"
        >
          <div className="relative w-full max-w-2xl rounded-3xl border border-white/20 bg-white p-6 shadow-2xl sm:p-8">
            <button
              type="button"
              onClick={() => setVideoModalOpen(false)}
              aria-label="Close platform walkthrough"
              className="absolute right-4 top-4 rounded-full p-2 text-slate-500 hover:bg-slate-100 hover:text-navy-900"
            >
              <X className="h-5 w-5" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-ice-100 px-3 py-1 text-xs font-semibold text-royal-600">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              FranchiseDunia Executive Walkthrough
            </span>
            <h2
              id="walkthrough-title"
              className="mt-3 font-display text-2xl font-bold text-navy-900"
            >
              One Organized Global Ecosystem for Business Growth
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Today, discovering franchises, businesses for sale, joint ventures, strategic
              partnerships, capital raises, and business expos forces dealmakers across fragmented
              portals. FranchiseDunia unifies all six verticals inside a single verifiable platform.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200/80 bg-ice-50 p-4">
                <div className="flex items-center gap-2 font-display text-sm font-bold text-navy-900">
                  <Layers className="h-4 w-4 text-royal-600" aria-hidden="true" />
                  Core Opportunity Verticals
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Franchises, Businesses for Sale (with confidential teaser mode), Joint Ventures,
                  Strategic Partnerships, Jurisdiction-Gated Investments, and Business Events.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-ice-50 p-4">
                <div className="flex items-center gap-2 font-display text-sm font-bold text-navy-900">
                  <Database className="h-4 w-4 text-royal-600" aria-hidden="true" />
                  Production Engineering Stack
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Next.js + React + TypeScript + Tailwind CSS + Three.js/R3F paired with Node.js,
                  Express.js REST APIs (`/api/v1`), and MongoDB.
                </p>
              </div>
            </div>

            <ul className="mt-4 space-y-2 rounded-2xl bg-navy-950 p-4 text-xs text-slate-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                Public discovery without login friction; authenticated networking to prevent spam.
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                Independent administrator-reviewed verification strictly separated from paid plans.
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
              >
                Close
              </button>
              <Link
                href="/explore"
                onClick={() => setVideoModalOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-full bg-royal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
              >
                Explore Marketplace
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
