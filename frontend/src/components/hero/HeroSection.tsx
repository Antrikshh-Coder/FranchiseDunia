'use client';

import gsap from 'gsap';
import {
  ArrowRight,
  Database,
  Globe,
  Layers,
  Play,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { HeroGlobeStage } from '@/components/3d/HeroGlobeStage';
import { Dialog } from '@/components/ui/Dialog';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { CinematicSkyline } from './CinematicSkyline';
import { FloatingOpportunityCards } from './FloatingOpportunityCards';
import { IntroSequence } from './IntroSequence';

interface HeroSectionProps {
  children?: ReactNode;
}

export function HeroSection({ children }: HeroSectionProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const leftColRef = useRef<HTMLDivElement>(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [replayIntroTrigger, setReplayIntroTrigger] = useState(false);
  const [introActive, setIntroActive] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || introActive || !leftColRef.current) return;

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
  }, [prefersReducedMotion, introActive]);

  return (
    <section className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden pt-16 sm:pt-[72px] lg:pt-20">
      <IntroSequence
        forceOpen={replayIntroTrigger}
        onActiveChange={setIntroActive}
        onComplete={() => setReplayIntroTrigger(false)}
      />
      <CinematicSkyline />

      {/* Main Split Hero Content centered vertically inside top waterfront stage */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1340px] flex-1 items-center px-4 pb-2 pt-2 sm:px-6 lg:px-8">
        <div className="grid w-full items-center gap-6 lg:grid-cols-12 lg:gap-4">
          {/* Left Column: Exact Reference Badge, 2-Line Headline, Description & CTAs */}
          <div ref={leftColRef} className="min-w-0 lg:col-span-5 xl:col-span-5">
            <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/80 px-4 py-1.5 shadow-[0_6px_20px_rgba(11,31,68,0.08)] backdrop-blur-md">
              <Globe className="h-4 w-4 text-[#1450C8]" aria-hidden="true" />
              <span className="text-xs font-semibold tracking-wide text-[#0B1F44]">
                Global Business Ecosystem
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
            </div>

            <h1 className="hero-stagger mt-5 font-display text-[36px] font-extrabold leading-[1.06] tracking-tight text-[#0B1F44] sm:text-[46px] lg:text-[46px] xl:text-[54px]">
              <span className="sm:whitespace-nowrap lg:whitespace-normal xl:whitespace-nowrap">Discover Opportunities.</span>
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
                className="group inline-flex items-center gap-3 rounded-full bg-white/60 py-1 pl-1 pr-4 text-sm font-semibold text-[#0B1F44] backdrop-blur-sm transition hover:text-[#1450C8] focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-500"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#0B1F44]/40 bg-white/55 text-[#0B1F44] shadow-sm backdrop-blur-sm transition-transform group-hover:scale-105 group-hover:border-[#1450C8] group-hover:bg-white group-hover:text-[#1450C8]">
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" aria-hidden="true" />
                </span>
                Watch Video
              </button>
            </div>
          </div>

          {/* Right Column: Interactive 3D Earth on Holographic Pedestal + 4 Perspective Floating Cards */}
          <div className="relative min-w-0 lg:col-span-7 xl:col-span-7">
            <div className="relative mx-auto max-w-[660px]">
              <HeroGlobeStage paused={introActive} />
              <FloatingOpportunityCards />
            </div>
          </div>
        </div>
      </div>

      {/* Unified Category Glass Dock & Curved Midnight-Navy Wave Bar */}
      {children}

      {/* Interactive Investor & Platform Showcase Video Modal */}
      <Dialog
        open={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
        title="FranchiseDunia — Discover Opportunities. Build Your Future."
        description="FranchiseDunia Executive Walkthrough"
        maxWidthClassName="max-w-3xl"
      >
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-navy-950 shadow-lg">
          <video
            controls
            autoPlay
            playsInline
            poster="/images/hero-cityscape.jpg"
            className="aspect-video w-full"
          >
            <source src="/videos/franchisedunia-showcase.mp4" type="video/mp4" />
            <track
              kind="captions"
              src="/videos/subtitles.vtt"
              srcLang="en"
              label="English"
              default
            />
          </video>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200/80 bg-ice-50 p-3.5">
            <div className="flex items-center gap-2 font-display text-xs font-bold text-navy-900 sm:text-sm">
              <Layers className="h-4 w-4 text-royal-600" aria-hidden="true" />
              6 Core Opportunity Verticals
            </div>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Franchises, Businesses for Sale, Joint Ventures, Strategic Partnerships, Investment
              Opportunities, and Global Events.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-ice-50 p-3.5">
            <div className="flex items-center gap-2 font-display text-xs font-bold text-navy-900 sm:text-sm">
              <Database className="h-4 w-4 text-royal-600" aria-hidden="true" />
              Enterprise Trust & Governance
            </div>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Organised business profiles, confidential diligence protection, and independent
              verification governance.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setVideoModalOpen(false);
              setReplayIntroTrigger(true);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-royal-600/30 bg-ice-50 px-5 py-2 text-sm font-semibold text-royal-600 hover:bg-ice-100"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            Replay 3D Intro
          </button>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setVideoModalOpen(false)}
              className="min-h-[40px] rounded-full border border-slate-200 px-5 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50"
            >
              Close
            </button>
            <Link
              href="/explore"
              onClick={() => setVideoModalOpen(false)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-royal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-navy-900"
            >
              Explore Marketplace
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Dialog>
    </section>
  );
}
