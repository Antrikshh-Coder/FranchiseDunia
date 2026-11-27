'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Play,
  Star,
  Plus,
  CheckCircle2,
  TrendingUp,
  Building2,
  Store,
  Sparkles,
} from 'lucide-react';

interface HeroSectionProps {
  onPlayIntro?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onPlayIntro }) => {
  return (
    <section className="relative min-h-[92vh] flex items-center pt-36 pb-24 lg:pt-44 lg:pb-28 overflow-hidden bg-gradient-to-b from-[#092C32] via-[#092C32] to-[#0c3840]">
      {/* Background Radial Atmosphere */}
      <div className="absolute top-1/4 right-1/4 w-[600px] h-[600px] bg-[#16464A]/60 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute top-1/3 left-1/4 w-[450px] h-[450px] bg-[#C8F36A]/8 rounded-full blur-[130px] pointer-events-none" />

      {/* Subtle Grid Lines Overlay */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, #C8F36A 1px, transparent 1px), linear-gradient(to bottom, #C8F36A 1px, transparent 1px)`,
          backgroundSize: '52px 52px',
        }}
      />

      <div className="max-w-[1360px] mx-auto px-6 sm:px-8 lg:px-12 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Headline, CTAs, Social Proof */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* Small Label Pill (13-14px) */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#16464A]/70 border border-[#C8F36A]/35 mb-6 shadow-sm"
            >
              <span className="w-2 h-2 rounded-full bg-[#C8F36A] animate-pulse" />
              <span className="text-xs sm:text-sm uppercase tracking-[0.2em] font-extrabold text-[#C8F36A] font-heading">
                INDIA'S BUSINESS OPPORTUNITY MARKETPLACE
              </span>
            </motion.div>

            {/* Main Heading (64–76px Desktop Scale) */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl sm:text-6xl lg:text-[68px] xl:text-[74px] font-extrabold font-heading text-white tracking-tight leading-[1.08] mb-7"
            >
              Where The{' '}
              <span className="text-[#C8F36A]">Right Opportunity</span>{' '}
              Creates Your Next{' '}
              <span className="text-[#C8F36A]">Success.</span>
            </motion.h1>

            {/* Description Text (18–20px Scale) */}
            <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg sm:text-[19px] text-slate-200 max-w-2xl leading-relaxed mb-9 font-sans"
            >
              Discover franchise brands, explore businesses for sale, connect with potential partners,
              and find business events — all through one connected business opportunity platform.
            </motion.p>

            {/* Prominent CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex items-center gap-4 mb-10"
            >
              <Link
                href="/opportunities"
                className="px-8 py-4 sm:py-4.5 rounded-full bg-[#C8F36A] hover:bg-[#D9F995] text-[#062329] font-extrabold text-base sm:text-lg shadow-lime hover:scale-105 active:scale-95 transition-all duration-300 flex items-center gap-3.5 group font-data"
              >
                <span>Explore Opportunities</span>
                <div className="w-7 h-7 rounded-full bg-[#062329] text-[#C8F36A] flex items-center justify-center group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>

              {onPlayIntro ? (
                <button
                  type="button"
                  onClick={onPlayIntro}
                  className="w-14 h-14 rounded-full bg-[#16464A]/80 hover:bg-[#16464A] border border-white/15 hover:border-[#C8F36A]/60 text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-lg group cursor-pointer"
                  title="Watch Brand Reveal Intro"
                  aria-label="Watch Brand Reveal Intro"
                >
                  <Play className="w-5 h-5 fill-white ml-0.5 group-hover:fill-[#C8F36A] group-hover:text-[#C8F36A] transition-colors" />
                </button>
              ) : (
                <a
                  href="#how-it-works"
                  className="w-14 h-14 rounded-full bg-[#16464A]/80 hover:bg-[#16464A] border border-white/15 hover:border-[#C8F36A]/60 text-white flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-lg group"
                  title="Discover How It Works"
                  aria-label="Discover How It Works"
                >
                  <Play className="w-5 h-5 fill-white ml-0.5 group-hover:fill-[#C8F36A] group-hover:text-[#C8F36A] transition-colors" />
                </a>
              )}
            </motion.div>

            {/* Three Concise Benefits: DISCOVER • CONNECT • GROW */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.38 }}
              className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm uppercase tracking-[0.25em] font-extrabold text-[#C8F36A] font-heading mb-9"
            >
              <span>DISCOVER</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#C8F36A]/60" />
              <span>CONNECT</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#C8F36A]/60" />
              <span>GROW</span>
            </motion.div>

            {/* Compact Social Proof / Rating Area */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-6 pt-6 border-t border-[#16464A]/90 w-full max-w-xl"
            >
              {/* Rating */}
              <div className="flex items-center gap-3.5">
                <div className="text-4xl font-extrabold text-white font-heading">
                  4.9
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center text-[#C8F36A] text-sm">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#C8F36A]" />
                    ))}
                    <span className="text-slate-300 text-xs sm:text-sm font-semibold ml-2">(4.9/5)</span>
                  </div>
                  <span className="text-xs sm:text-sm text-slate-300 font-medium mt-0.5">
                    Verified Reviews From Marketplace Investors
                  </span>
                </div>
              </div>

              {/* Network Avatars */}
              <div className="flex items-center gap-3 pl-0 sm:pl-6 sm:border-l border-[#16464A]">
                <div className="flex flex-col">
                  <span className="text-xs text-slate-300 font-bold uppercase tracking-wider mb-1.5">
                    Join Our Network Now:
                  </span>
                  <div className="flex items-center -space-x-2.5">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80"
                      alt="Investor"
                      className="w-9 h-9 rounded-full border-2 border-[#092C32] object-cover"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80"
                      alt="Brand Owner"
                      className="w-9 h-9 rounded-full border-2 border-[#092C32] object-cover"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&auto=format&fit=crop&q=80"
                      alt="Entrepreneur"
                      className="w-9 h-9 rounded-full border-2 border-[#092C32] object-cover"
                    />
                    <div className="w-9 h-9 rounded-full bg-[#C8F36A] text-[#062329] border-2 border-[#092C32] flex items-center justify-center font-black text-xs shadow-md">
                      <Plus className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Floating Dimensional Composition (45-50% width) */}
          <div className="lg:col-span-5 relative flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative w-full max-w-[490px] h-[550px] flex items-center justify-center"
            >
              {/* Floating Dark Pill Badge (Top Right) */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute top-0 right-0 sm:-right-4 z-30 px-5 py-3 rounded-full bg-[#062329]/98 border border-[#16464A] shadow-2xl backdrop-blur-xl flex items-center gap-2.5"
              >
                <div className="w-6 h-6 rounded-full bg-[#C8F36A]/20 flex items-center justify-center text-[#C8F36A]">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-white">
                  Guiding Growth To Elevate Your Ambition
                </span>
              </motion.div>

              {/* Main Phone Mockup */}
              <motion.div
                animate={{ y: [0, 10, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="relative w-[300px] sm:w-[330px] h-[480px] rounded-[44px] bg-gradient-to-b from-[#10383F] to-[#062329] p-3.5 shadow-2xl border-4 border-[#16464A] rotate-[-5deg] overflow-hidden"
              >
                {/* Notch */}
                <div className="w-28 h-4.5 bg-[#062329] rounded-full mx-auto mb-3" />

                {/* Screen Content */}
                <div className="h-full rounded-[32px] bg-[#F8FAF7] p-4.5 text-[#102E32] flex flex-col justify-between shadow-inner">
                  <div>
                    {/* Top Deal Banner */}
                    <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#C8F36A] shadow-sm mb-3.5">
                      <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#062329]/80 block">
                          Avg. Franchise Deal
                        </span>
                        <span className="text-xl font-black text-[#062329] font-heading">
                          ₹35,00,000
                        </span>
                      </div>
                      <div className="w-9 h-9 rounded-full bg-[#062329] text-[#C8F36A] flex items-center justify-center">
                        <TrendingUp className="w-4.5 h-4.5" />
                      </div>
                    </div>

                    {/* Investment Graph */}
                    <div className="p-3.5 rounded-2xl bg-white border border-slate-200/90 mb-3 shadow-xs">
                      <div className="flex items-center justify-between text-xs sm:text-sm font-bold mb-2">
                        <span>Investment Traction</span>
                        <span className="text-[#9ECB4A]">+24.8%</span>
                      </div>
                      <div className="h-14 w-full flex items-end gap-1.5 pt-2">
                        {[40, 65, 45, 80, 60, 95, 75, 100].map((h, i) => (
                          <div
                            key={i}
                            className="flex-1 bg-[#C8F36A] rounded-t-sm"
                            style={{ height: `${h}%` }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Sample Opportunities */}
                    <div className="space-y-2.5">
                      <div className="p-3 rounded-xl bg-white border border-slate-200/90 flex items-center justify-between shadow-xs">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-lg bg-[#092C32] text-[#C8F36A] flex items-center justify-center font-bold text-sm">
                            <Building2 className="w-4.5 h-4.5" />
                          </div>
                          <div>
                            <div className="text-xs sm:text-sm font-bold text-[#102E32]">Naturals Salon</div>
                            <div className="text-xs text-[#526268]">Beauty & Wellness</div>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#092C32] bg-[#E5FCC2] px-2.5 py-0.5 rounded-full">
                          FOFO
                        </span>
                      </div>

                      <div className="p-3 rounded-xl bg-white border border-slate-200/90 flex items-center justify-between shadow-xs">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-lg bg-[#092C32] text-[#C8F36A] flex items-center justify-center font-bold text-sm">
                            <Store className="w-4.5 h-4.5" />
                          </div>
                          <div>
                            <div className="text-xs sm:text-sm font-bold text-[#102E32]">Chai Point QSR</div>
                            <div className="text-xs text-[#526268]">Food & Beverage</div>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#092C32] bg-[#E5FCC2] px-2.5 py-0.5 rounded-full">
                          FOCO
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-center py-1">
                    <span className="text-xs text-slate-400 font-bold">
                      FranchiseDunia Mobile Experience
                    </span>
                  </div>
                </div>
              </motion.div>

              {/* Secondary Shadow Phone */}
              <div className="absolute w-[280px] h-[460px] rounded-[40px] bg-[#062329]/80 border border-[#16464A] -z-10 rotate-[7deg] translate-x-8 translate-y-6 shadow-2xl backdrop-blur-sm" />

              {/* Floating Lime Badge Card */}
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-4 right-0 sm:-right-4 z-30 p-6 rounded-3xl bg-[#C8F36A] text-[#062329] shadow-2xl flex flex-col items-start border-2 border-white/60"
              >
                <div className="text-4xl font-black font-heading leading-none">
                  500+
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-[#062329]/90 mt-1">
                  Verified Brands & Networks
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
