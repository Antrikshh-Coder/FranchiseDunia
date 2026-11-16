'use client';

import React from 'react';
import Link from 'next/link';
import {
  Building2,
  Store,
  Users2,
  Calendar,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';

export const QuickCategoryPanel: React.FC = () => {
  const cards = [
    {
      title: 'Franchise Opportunities',
      desc: 'Proven, operational Indian and global brand formats ready for city-level expansion, high footfall retail, and master franchise deals.',
      icon: Building2,
      href: '/franchises',
      theme: 'dark',
      badge: 'FOCO & FOFO Formats',
    },
    {
      title: 'Businesses for Sale',
      desc: 'Acquire established, revenue-generating commercial enterprises with verified assets, active cash flows, and trained staff.',
      icon: Store,
      href: '/business-for-sale',
      theme: 'light',
      badge: 'Operational Assets',
    },
    {
      title: 'Partnerships & Joint Ventures',
      desc: 'Connect with strategic co-founders, expansion capital providers, and master operating partners to co-invest in high-potential ventures.',
      icon: Users2,
      href: '/partnerships',
      theme: 'light',
      badge: 'Co-Founders & Capital',
    },
    {
      title: 'Business Events & Expos',
      desc: 'Meet face-to-face with brand franchisors, angel investors, and SME dealmakers across top convention centers in India.',
      icon: Calendar,
      href: '/events',
      theme: 'dark',
      badge: 'B2B Summits & Expos',
    },
  ];

  return (
    <section className="py-24 sm:py-28 relative bg-[#F8FAF7] border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-8 lg:px-12">
        {/* Section Heading (38–48px scale) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E5FCC2] text-[#062329] text-xs sm:text-sm font-bold uppercase tracking-wider mb-3.5 font-heading">
              <Sparkles className="w-4 h-4 text-[#062329]" />
              <span>OPPORTUNITY ECOSYSTEM</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#102E32] font-heading tracking-tight leading-tight">
              Explore the World of Business Opportunities
            </h2>
            <p className="text-base sm:text-lg text-[#526268] mt-4 font-sans leading-relaxed">
              Discover verified franchise networks, commercial business acquisitions, strategic partnerships, and flagship trade summits across India.
            </p>
          </div>

          <Link
            href="/opportunities"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#092C32] text-white hover:bg-[#16464A] font-bold text-sm sm:text-[15px] transition-all shadow-md group shrink-0"
          >
            <span>All Categories</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform text-[#C8F36A]" />
          </Link>
        </div>

        {/* 4 Large Substantial Category Cards (Combination of Dark Teal & White) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7 items-stretch">
          {cards.map((card) => {
            const Icon = card.icon;
            const isDark = card.theme === 'dark';

            return (
              <Link
                key={card.title}
                href={card.href}
                className={`group relative p-8 sm:p-9 rounded-[32px] transition-all duration-300 flex flex-col justify-between hover:shadow-2xl hover:-translate-y-2 ${
                  isDark
                    ? 'bg-[#092C32] border border-[#16464A] text-white'
                    : 'bg-white border border-slate-200/90 text-[#102E32] shadow-sm'
                }`}
              >
                <div>
                  {/* Top Row: Lime Circular Icon & Badge */}
                  <div className="flex items-center justify-between mb-8">
                    <div className="w-14 h-14 rounded-2xl bg-[#C8F36A] text-[#062329] flex items-center justify-center shadow-lime group-hover:scale-110 transition-transform">
                      <Icon className="w-7 h-7" />
                    </div>

                    <span
                      className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                        isDark
                          ? 'bg-[#16464A] text-[#C8F36A]'
                          : 'bg-[#E5FCC2] text-[#062329]'
                      }`}
                    >
                      {card.badge}
                    </span>
                  </div>

                  {/* Card Heading (23–26px) */}
                  <h3
                    className={`text-2xl sm:text-[26px] font-bold font-heading mb-3 leading-snug tracking-tight ${
                      isDark ? 'text-white group-hover:text-[#C8F36A]' : 'text-[#102E32] group-hover:text-[#092C32]'
                    } transition-colors`}
                  >
                    {card.title}
                  </h3>

                  {/* Description (15–17px) */}
                  <p
                    className={`text-[15px] sm:text-base leading-relaxed font-sans ${
                      isDark ? 'text-slate-300' : 'text-[#526268]'
                    }`}
                  >
                    {card.desc}
                  </p>
                </div>

                {/* Bottom Action Row */}
                <div
                  className={`mt-10 pt-5 flex items-center justify-between text-sm sm:text-[15px] font-bold border-t ${
                    isDark ? 'border-white/10 text-[#C8F36A]' : 'border-slate-100 text-[#092C32]'
                  }`}
                >
                  <span>Explore Listings</span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform group-hover:translate-x-1 ${
                      isDark ? 'bg-[#16464A] text-[#C8F36A]' : 'bg-[#E5FCC2] text-[#062329]'
                    }`}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default QuickCategoryPanel;
