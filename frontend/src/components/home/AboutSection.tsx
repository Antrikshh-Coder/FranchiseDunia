'use client';

import React from 'react';
import Link from 'next/link';
import {
  Compass,
  Target,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section className="py-24 sm:py-28 relative bg-white border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Business Meeting Photography & Supporting Blocks */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            {/* Top Large Business Meeting Photography */}
            <div className="relative rounded-[36px] overflow-hidden shadow-2xl border-4 border-slate-100 group">
              <img
                src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=1000&auto=format&fit=crop&q=80"
                alt="FranchiseDunia Business Consultation"
                className="w-full h-[360px] sm:h-[400px] object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
            </div>

            {/* Supporting Information Blocks (Vision & Mission) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="p-6 rounded-2xl bg-[#F8FAF7] border border-slate-200/90 shadow-sm flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#C8F36A] text-[#062329] flex items-center justify-center shrink-0 shadow-lime">
                  <Compass className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-[#102E32] font-heading mb-1.5">
                    Marketplace Vision
                  </h4>
                  <p className="text-sm text-[#526268] leading-relaxed">
                    Democratizing franchise discovery and capital allocation for India's next generation of entrepreneurs.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#F8FAF7] border border-slate-200/90 shadow-sm flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#C8F36A] text-[#062329] flex items-center justify-center shrink-0 shadow-lime">
                  <Target className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-[#102E32] font-heading mb-1.5">
                    Platform Mission
                  </h4>
                  <p className="text-sm text-[#526268] leading-relaxed">
                    Connecting verified brand founders directly with serious investors and commercial business operators.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: About Us Copy & Value Points */}
          <div className="lg:col-span-6 flex flex-col items-start">
            {/* Small Label Pill (13-15px) */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#E5FCC2] text-[#062329] text-xs sm:text-sm font-bold uppercase tracking-wider mb-5 font-heading">
              <span>ABOUT FRANCHISEDUNIA</span>
            </div>

            {/* Main Heading (42–48px scale) */}
            <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#102E32] font-heading tracking-tight leading-[1.14] mb-6">
              Connecting Ambition With the Right Business Opportunities.
            </h2>

            {/* Description (17–19px scale) */}
            <p className="text-base sm:text-lg text-[#526268] leading-relaxed mb-8 font-sans">
              FranchiseDunia brings investors, entrepreneurs, franchise brands, business owners, and event
              organizers together through one connected platform designed to make business discovery and
              connections easier.
            </p>

            {/* Three Value Points (16-18px) */}
            <div className="space-y-4 mb-9 w-full">
              <div className="flex items-center gap-3.5">
                <div className="w-6 h-6 rounded-full bg-[#C8F36A] text-[#062329] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span className="text-base sm:text-lg font-semibold text-[#102E32]">
                  Discover new opportunities curated across high-growth commercial sectors.
                </span>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="w-6 h-6 rounded-full bg-[#C8F36A] text-[#062329] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span className="text-base sm:text-lg font-semibold text-[#102E32]">
                  Connect with relevant business owners and brand founders directly without middlemen.
                </span>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="w-6 h-6 rounded-full bg-[#C8F36A] text-[#062329] flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span className="text-base sm:text-lg font-semibold text-[#102E32]">
                  Explore events and partnerships with transparent unit economics.
                </span>
              </div>
            </div>

            {/* Bottom Dark Teal Pill Callout */}
            <div className="w-full p-5 sm:p-6 rounded-3xl bg-[#092C32] border border-[#16464A] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-xl">
              <div className="flex items-center gap-3.5">
                <div className="w-7 h-7 rounded-full bg-[#C8F36A] text-[#062329] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4.5 h-4.5" />
                </div>
                <span className="text-sm sm:text-[15px] text-slate-200 font-medium leading-snug">
                  Join India's premier verified business opportunity marketplace today.
                </span>
              </div>

              <Link
                href="/about"
                className="px-6 py-3 rounded-full bg-[#C8F36A] hover:bg-[#D9F995] text-[#062329] text-sm font-extrabold shrink-0 flex items-center gap-2 transition-all shadow-lime"
              >
                <span>Learn More</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
