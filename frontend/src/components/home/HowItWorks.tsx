'use client';

import React from 'react';
import Link from 'next/link';
import { Search, MessageSquare, TrendingUp, ArrowRight } from 'lucide-react';

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      number: '01',
      title: 'Discover',
      subtitle: 'Explore business opportunities.',
      desc: 'Browse hundreds of verified franchise brand formats, operational business acquisitions, and JV deals filtered by city and investment budget.',
      icon: Search,
    },
    {
      number: '02',
      title: 'Connect',
      subtitle: 'Submit enquiries and connect with owners.',
      desc: 'Initiate direct, confidential conversations with brand franchisors and business sellers. Review unit economics, business models, and arrange territory meetings.',
      icon: MessageSquare,
    },
    {
      number: '03',
      title: 'Grow',
      subtitle: 'Take the next step in your business journey.',
      desc: 'Complete commercial due diligence, finalize territorial franchise agreements, and launch profitable operations with complete brand playbooks.',
      icon: TrendingUp,
    },
  ];

  return (
    <section id="how-it-works" className="py-24 relative bg-[#F8FAF7] border-b border-slate-200 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E5FCC2] text-[#062329] text-xs sm:text-sm font-bold uppercase tracking-wider mb-3.5 font-heading">
            <span>Structured Process</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#102E32] font-heading tracking-tight mt-2">
            How FranchiseDunia Works
          </h2>
          <p className="text-base sm:text-lg text-[#526268] mt-4 leading-relaxed font-sans">
            From initial discovery to commercial signing, our structured workflow protects your time and
            accelerates verified business partnerships.
          </p>
        </div>

        {/* 3 Step Horizontal Process */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="relative flex flex-col p-8 sm:p-9 rounded-[32px] bg-white border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-[#16464A] transition-all duration-300 group hover:-translate-y-1.5"
              >
                {/* Step Icon & Watermark */}
                <div className="flex items-center justify-between mb-7">
                  <div className="w-16 h-16 rounded-2xl bg-[#C8F36A] text-[#062329] flex items-center justify-center group-hover:scale-105 transition-transform shadow-lime">
                    <Icon className="w-8 h-8" />
                  </div>
                  <span className="text-4xl sm:text-5xl font-black text-slate-200 font-data group-hover:text-[#9ECB4A]/50 transition-colors">
                    {step.number}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-[26px] font-extrabold text-[#102E32] font-heading mb-2">
                  {step.title}
                </h3>
                <h4 className="text-base sm:text-[17px] font-bold text-[#092C32] font-heading mb-3">
                  {step.subtitle}
                </h4>
                <p className="text-[15px] sm:text-base text-[#526268] leading-relaxed font-sans">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-14 text-center">
          <Link
            href="/opportunities"
            className="inline-flex items-center gap-3 px-9 py-4 rounded-full bg-[#092C32] text-white hover:bg-[#16464A] font-bold text-base sm:text-lg transition-all shadow-md group"
          >
            <span>Start Exploring Opportunities</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform text-[#C8F36A]" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
