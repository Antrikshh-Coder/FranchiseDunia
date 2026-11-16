'use client';

import React from 'react';
import Link from 'next/link';
import {
  Compass,
  Users2,
  FileCheck2,
  CalendarCheck2,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export const WhyFranchiseDunia: React.FC = () => {
  const benefits = [
    {
      number: '01',
      title: 'Opportunity Discovery',
      subtitle: 'Curated marketplace across verified sectors.',
      desc: 'Browse hundreds of verified franchise brand formats, operational business acquisitions, and JV deals filtered by city and investment budget.',
      icon: Compass,
      href: '/opportunities',
    },
    {
      number: '02',
      title: 'Business Networking',
      subtitle: 'Connect with verified brand founders directly.',
      desc: 'Direct, moderated communication channels with verified brand owners, master franchisors, and legitimate commercial business sellers without middlemen.',
      icon: Users2,
      href: '/franchises',
    },
    {
      number: '03',
      title: 'Transparent Information',
      subtitle: 'Rigorous procedural data and verified economics.',
      desc: 'Transparent unit economics, verified capital requirements, franchise models (FOCO & FOFO), and space configurations side-by-side.',
      icon: FileCheck2,
      href: '/business-for-sale',
    },
    {
      number: '04',
      title: 'Business Event Discovery',
      subtitle: 'Meet tomorrow’s leaders face-to-face.',
      desc: 'Attend premier B2B expos, trade conclaves, investor roundtables, and brand discovery days across major convention centers.',
      icon: CalendarCheck2,
      href: '/events',
    },
  ];

  return (
    <section className="py-24 sm:py-28 relative bg-[#092C32] text-white overflow-hidden">
      {/* Background Subtle Lime & Teal Glows */}
      <div className="absolute top-1/4 left-1/4 w-[550px] h-[550px] bg-[#16464A]/50 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[#C8F36A]/6 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-[1360px] mx-auto px-6 sm:px-8 lg:px-12 relative z-10">
        {/* Section Heading (40-48px scale) */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#16464A] text-[#C8F36A] text-xs sm:text-sm font-bold uppercase tracking-wider mb-4 font-heading border border-[#C8F36A]/25">
            <Sparkles className="w-4 h-4 text-[#C8F36A]" />
            <span>THE FRANCHISEDUNIA ADVANTAGE</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-extrabold text-white font-heading tracking-tight leading-tight">
            A Better Way to Discover Business Opportunities.
          </h2>
          <p className="text-slate-300 text-base sm:text-lg mt-4 font-sans leading-relaxed">
            A comprehensive, technology-driven marketplace engineered for entrepreneurs, investors, and
            expanding brand owners seeking verified business connections.
          </p>
        </div>

        {/* 4 Feature Blocks in Spacious Modern Cards (p-8 internal padding) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7">
          {benefits.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="group relative p-8 sm:p-9 rounded-[32px] bg-[#062329]/80 border border-[#16464A] hover:border-[#C8F36A]/50 transition-all duration-300 flex flex-col justify-between hover:shadow-2xl hover:-translate-y-2"
              >
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-14 h-14 rounded-2xl bg-[#C8F36A] text-[#062329] flex items-center justify-center group-hover:scale-110 transition-transform shadow-lime">
                      <Icon className="w-7 h-7" />
                    </div>
                    <span className="text-3xl sm:text-4xl font-black text-[#16464A] font-data group-hover:text-[#C8F36A]/30 transition-colors">
                      {b.number}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-[22px] font-bold text-white group-hover:text-[#C8F36A] transition-colors font-heading mb-2 leading-snug">
                    {b.title}
                  </h3>

                  <h4 className="text-xs sm:text-sm font-bold text-[#C8F36A] font-heading mb-3.5 leading-snug">
                    {b.subtitle}
                  </h4>

                  <p className="text-slate-300 text-sm sm:text-[15px] leading-relaxed font-sans">
                    {b.desc}
                  </p>
                </div>

                <div className="mt-9 pt-5 border-t border-white/10">
                  <Link
                    href={b.href}
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#C8F36A] hover:underline font-heading"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Due Diligence Notice (14px) */}
        <div className="mt-16 text-center">
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto flex items-center justify-center gap-2.5 font-sans">
            <ShieldCheck className="w-5 h-5 text-[#C8F36A] shrink-0" />
            <span>
              All listings undergo verification and moderation. We encourage prospective investors to conduct independent financial due diligence.
            </span>
          </p>
        </div>
      </div>
    </section>
  );
};

export default WhyFranchiseDunia;
