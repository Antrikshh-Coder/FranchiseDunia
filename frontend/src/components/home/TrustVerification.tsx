'use client';

import React from 'react';
import { ShieldCheck, FileSearch, Lock, AlertCircle, CheckCircle2, UserCheck } from 'lucide-react';

export const TrustVerification: React.FC = () => {
  const pillars = [
    {
      icon: FileSearch,
      title: 'Listing Review',
      desc: 'Every franchise expansion, business-for-sale, and joint venture listing undergoes human review to confirm complete data disclosures.',
    },
    {
      icon: UserCheck,
      title: 'Business Identity Checks',
      desc: 'We verify Ministry of Corporate Affairs (MCA) records, CIN registrations, and GST certificates prior to awarding the Verified Brand badge.',
    },
    {
      icon: CheckCircle2,
      title: 'Brand Information Review',
      desc: 'Clear auditing of disclosed investment brackets, space square-foot requirements, and business models (FOCO & FOFO).',
    },
    {
      icon: ShieldCheck,
      title: 'Active Moderation',
      desc: 'Ongoing oversight and moderation to prevent spam, duplicate submissions, and unverified commercial claims.',
    },
    {
      icon: Lock,
      title: 'Secure Enquiry Handling',
      desc: 'All inquiries are encrypted and delivered directly to verified brand decision-makers without unauthorized third-party broker interception.',
    },
  ];

  return (
    <section className="py-24 relative bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Heading & Governance */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E5FCC2] text-[#062329] text-xs sm:text-sm font-bold uppercase tracking-wider font-heading">
              <span>Governance & Trust</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#102E32] font-heading tracking-tight leading-tight">
              Built Around Transparency and Better Connections.
            </h2>

            <p className="text-base sm:text-lg text-[#526268] leading-relaxed font-sans">
              Business investments require substantial capital and trust. FranchiseDunia establishes
              structured protocols, verified commercial credentials, and direct communication channels so
              you can evaluate opportunities with clarity.
            </p>

            {/* Due Diligence Notice */}
            <div className="p-6 rounded-2xl bg-[#F8FAF7] border border-slate-200 text-[#526268] text-sm sm:text-[15px] leading-relaxed flex items-start gap-4 shadow-sm">
              <AlertCircle className="w-5 h-5 shrink-0 text-[#092C32] mt-0.5" />
              <div>
                <span className="font-bold block text-[#102E32] mb-1 font-heading text-base">
                  Important Due Diligence Notice:
                </span>
                Verification badges confirm that procedural documentation and corporate registry reviews were completed.
                They do not constitute financial advice, business valuation certification, or guarantees of future earnings.
                Prospective partners should always conduct independent legal and financial due diligence.
              </div>
            </div>
          </div>

          {/* Right Column: Verification Pillars */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {pillars.map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={i}
                  className="p-7 rounded-[28px] bg-[#F8FAF7] border border-slate-200/90 hover:border-[#16464A] transition-all duration-300 shadow-sm hover:shadow-md"
                >
                  <div className="w-13 h-13 w-12 h-12 rounded-2xl bg-[#C8F36A] text-[#062329] flex items-center justify-center mb-5 shadow-lime">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-[#102E32] mb-2.5 font-heading">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-[15px] text-[#526268] leading-relaxed font-sans">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TrustVerification;
