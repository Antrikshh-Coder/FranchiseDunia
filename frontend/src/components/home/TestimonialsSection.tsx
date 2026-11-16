'use client';

import React from 'react';
import { Star, Quote, Building2, UserCheck, Info } from 'lucide-react';

export const TestimonialsSection: React.FC = () => {
  const testimonials = [
    {
      name: 'Rajeev Singhal',
      role: 'Master Franchise Partner (Pune)',
      brand: 'Chai Point Cafe Format',
      quote:
        'FranchiseDunia simplified our expansion research tremendously. In a single afternoon, we compared unit economics, space criteria, and direct FDD terms with the brand leadership. Our first outlet on FC Road reached operating breakeven in record time.',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    },
    {
      name: 'Smita Kulkarni',
      role: 'Business Buyer & Ex-Tech Director',
      brand: 'Acquired Cloud Kitchen Hub (Bengaluru)',
      quote:
        'Finding an operational business with transparent revenue data and confidential seller identity was seamless. The enquiry workflow gave us peace of mind and prevented broker inflation. Highly recommended for professionals looking to acquire running businesses.',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    },
    {
      name: 'Tarun Mehra',
      role: 'Head of Franchise Alliances',
      brand: 'EuroKids Pre-Schools',
      quote:
        'As a franchisor, finding qualified investors with commercial real estate is our biggest growth lever. FranchiseDunia’s verification standard filters out casual inquiries and connects us only with vetted partners.',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    },
  ];

  return (
    <section className="py-20 relative bg-brand-surface/30 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-400 mb-3">
            <Info className="w-3.5 h-3.5 text-brand-gold" />
            <span>COMMUNITY FEEDBACK (DEMO PILOT TESTIMONIALS)</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight">
            Trusted by Entrepreneurs & Brands
          </h2>
          <p className="text-slate-400 text-sm mt-2">
            Read what franchise investors, brand operators, and business sellers say about their platform experience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className="p-6 rounded-3xl glass-panel border border-slate-800 hover:border-brand-gold/30 transition-all flex flex-col justify-between bg-brand-deep/70"
            >
              <div>
                <div className="flex items-center gap-1 text-brand-gold mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed italic mb-6">
                  "{t.quote}"
                </p>
              </div>

              <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
                <img
                  src={t.avatar}
                  alt={t.name}
                  className="w-11 h-11 rounded-full object-cover border border-brand-gold/30"
                />
                <div>
                  <h4 className="text-sm font-bold text-white font-heading">{t.name}</h4>
                  <p className="text-[11px] text-brand-gold">{t.role}</p>
                  <p className="text-[10px] text-slate-400">{t.brand}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;

