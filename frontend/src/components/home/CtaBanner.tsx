'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, UserPlus, Sparkles } from 'lucide-react';

export const CtaBanner: React.FC = () => {
  return (
    <section className="py-24 relative bg-[#062329] overflow-hidden">
      {/* Background Decorative Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-[#C8F36A]/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-0 right-0 w-[450px] h-[450px] bg-[#16464A]/40 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="relative rounded-[40px] p-8 sm:p-16 overflow-hidden border border-[#16464A] shadow-2xl bg-gradient-to-br from-[#092C32] via-[#092C32] to-[#062329] text-center max-w-4xl mx-auto">
          {/* Top Label */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#16464A]/80 border border-[#C8F36A]/30 mb-7 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#C8F36A] animate-pulse" />
            <span className="text-xs sm:text-sm uppercase tracking-[0.2em] font-bold text-[#C8F36A] font-heading">
              JOIN FRANCHISEDUNIA
            </span>
          </div>

          {/* Heading */}
          <h2 className="text-4xl sm:text-5xl lg:text-[58px] font-extrabold text-white font-heading tracking-tight leading-[1.12] mb-6">
            Your Next Big Opportunity Starts Here.
          </h2>

          {/* Description */}
          <p className="text-lg sm:text-xl text-slate-200 leading-relaxed max-w-2xl mx-auto mb-10 font-sans">
            Discover opportunities, connect with the right people, and explore new possibilities with FranchiseDunia.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/opportunities"
              className="w-full sm:w-auto px-9 py-4.5 rounded-full bg-[#C8F36A] hover:bg-[#D9F995] text-[#062329] font-extrabold text-base sm:text-lg shadow-lime hover:scale-105 active:scale-95 transition-all duration-300 flex items-center justify-center gap-3 group"
            >
              <span>Explore Opportunities</span>
              <div className="w-6 h-6 rounded-full bg-[#062329] text-[#C8F36A] flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </Link>

            <Link
              href="/register"
              className="w-full sm:w-auto px-9 py-4.5 rounded-full bg-[#16464A]/80 hover:bg-[#16464A] border border-white/20 hover:border-[#C8F36A]/60 text-white font-bold text-base sm:text-lg active:scale-95 transition-all duration-300 flex items-center justify-center gap-2.5"
            >
              <UserPlus className="w-5 h-5 text-[#C8F36A]" />
              <span>Join FranchiseDunia</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CtaBanner;
