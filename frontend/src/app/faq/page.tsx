'use client';

import React, { useState } from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { ChevronDown, HelpCircle, Sparkles } from 'lucide-react';

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'How does FranchiseDunia verify listed brands?',
      a: 'We review foundational corporate documents including the Certificate of Incorporation (MCA / CIN), registered GST certificates, and trademark registry records. Verification confirms that the brand entity is legally incorporated and operating, but it does not evaluate business profitability or guarantee investment returns.',
    },
    {
      q: 'Is there any fee for investors to browse opportunities and submit enquiries?',
      a: 'No. Exploring opportunities, comparing franchise models, saving listings, and submitting direct enquiries to brand franchisors is 100% free for investors and buyers.',
    },
    {
      q: 'What is the difference between FOFO and FOCO franchise models?',
      a: 'In the FOFO (Franchise Owned Franchise Operated) model, the franchisee invests the capital and manages day-to-day operations with franchisor SOPs. In the FOCO (Franchise Owned Company Operated) model, the franchisee funds the store capital, but the brand’s professional management runs daily operations and shares revenue or profit percentages.',
    },
    {
      q: 'Can business sellers list their business confidentially?',
      a: 'Yes. Business owners can choose a confidential listing option where the exact trading name and specific address are masked behind an executive label (e.g. "Profitable B2B Marketing Agency in Pune"). Full disclosures are shared only after preliminary inquiry screening and signed confidentiality agreements.',
    },
    {
      q: 'Does FranchiseDunia hold or process investment funds directly?',
      a: 'No. FranchiseDunia operates strictly as a discovery, connection, and networking marketplace. All commercial negotiations, franchise fee payments, and contracts are concluded directly between the parties through their respective legal advisors.',
    },
    {
      q: 'How can franchisors list their brand on FranchiseDunia?',
      a: 'Franchisors can register an account with the "Franchise Brand" role, complete their brand profile with corporate registration details, and submit franchise opportunities. All submissions undergo administrative review before being published on the public marketplace.',
    },
  ];

  return (
    <div className="min-h-screen bg-brand-deep text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-32 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-gold/10 text-brand-gold text-xs font-semibold uppercase tracking-wider mb-2">
              <HelpCircle className="w-3.5 h-3.5" />
              <span>FREQUENTLY ASKED QUESTIONS</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-heading tracking-tight">
              Platform FAQ & Help
            </h1>
            <p className="text-slate-400 text-sm sm:text-base mt-2">
              Common questions on finding franchise brands, listing moderation, verification checks, and buyer-seller connections.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => {
              const isOpen = openIndex === i;
              return (
                <div
                  key={i}
                  className="rounded-2xl glass-panel border border-slate-800 overflow-hidden transition-all duration-200"
                >
                  <button
                    onClick={() => setOpenIndex(isOpen ? null : i)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-heading font-bold text-white hover:text-brand-gold transition-colors"
                  >
                    <span className="text-sm sm:text-base">{faq.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-brand-gold shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/60">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

