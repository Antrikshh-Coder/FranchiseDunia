'use client';

import React from 'react';
import Link from 'next/link';
import {
  UtensilsCrossed,
  GraduationCap,
  Stethoscope,
  ShoppingBag,
  Laptop,
  Dumbbell,
  Factory,
  Briefcase,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';

export const CategoriesSection: React.FC = () => {
  const categories = [
    {
      name: 'Food & Beverage',
      desc: 'High footfall QSRs, specialty cafes, fine dining & cloud kitchens.',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&auto=format&fit=crop&q=80',
      icon: UtensilsCrossed,
      href: '/franchises?industry=Food+%26+Beverage',
    },
    {
      name: 'Retail & FMCG',
      desc: 'Supermarket franchises, modern retail stores & eyewear outlets.',
      image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=600&auto=format&fit=crop&q=80',
      icon: ShoppingBag,
      href: '/franchises?industry=Retail+%26+Eyewear',
    },
    {
      name: 'Education & Daycare',
      desc: 'K-12 schools, premier preschools, coaching academies & EdTech.',
      image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=600&auto=format&fit=crop&q=80',
      icon: GraduationCap,
      href: '/franchises?industry=Education+%26+Childcare',
    },
    {
      name: 'Healthcare & Pharma',
      desc: 'Diagnostic clinic franchises, specialty pharma & wellness centres.',
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&auto=format&fit=crop&q=80',
      icon: Stethoscope,
      href: '/franchises?industry=Healthcare+%26+Biotech',
    },
    {
      name: 'Technology & SaaS',
      desc: 'Running IT services, B2B software agencies & automated platforms.',
      image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=600&auto=format&fit=crop&q=80',
      icon: Laptop,
      href: '/business-for-sale?industry=Technology+%26+Services',
    },
    {
      name: 'Fitness & Wellness',
      desc: 'Gyms, luxury day spas, premium salons & health studios.',
      image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&auto=format&fit=crop&q=80',
      icon: Dumbbell,
      href: '/franchises?industry=Beauty+%26+Wellness',
    },
    {
      name: 'Manufacturing Units',
      desc: 'Operational packaging plants, assembly units & processing hubs.',
      image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=600&auto=format&fit=crop&q=80',
      icon: Factory,
      href: '/business-for-sale?industry=Manufacturing',
    },
    {
      name: 'Professional Services',
      desc: 'Commercial logistics, accounting firms & facility management.',
      image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&auto=format&fit=crop&q=80',
      icon: Briefcase,
      href: '/opportunities?industry=Services',
    },
  ];

  return (
    <section className="py-24 sm:py-28 relative bg-white border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-8 lg:px-12">
        {/* Section Header (38-48px typography scale) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E5FCC2] text-[#062329] text-xs sm:text-sm font-bold uppercase tracking-wider mb-3.5 font-heading">
              <Sparkles className="w-4 h-4 text-[#062329]" />
              <span>INDUSTRY PORTFOLIO</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#102E32] font-heading tracking-tight leading-tight">
              Discover Opportunities Across Industries.
            </h2>
            <p className="text-base sm:text-lg text-[#526268] mt-4 font-sans leading-relaxed">
              Explore high-growth business opportunities tailored to your sector preference, expansion goals, and commercial capital.
            </p>
          </div>

          <Link
            href="/opportunities"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#C8F36A] hover:bg-[#D9F995] text-[#062329] font-extrabold text-sm sm:text-[15px] transition-all shadow-lime shrink-0"
          >
            <span>Explore All Sectors</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category Card Grid (Optibiz style) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {categories.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                href={cat.href}
                className="group relative rounded-[32px] overflow-hidden bg-[#092C32] border border-slate-200 shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col justify-between hover:-translate-y-2"
              >
                {/* Top Image (Large 48 height) */}
                <div className="relative h-48 w-full overflow-hidden">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#092C32] via-transparent to-transparent opacity-85" />
                </div>

                {/* Bottom Dark Teal Card Area (p-6 internal padding) */}
                <div className="p-6 bg-[#092C32] text-white flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-[#C8F36A] text-[#062329] flex items-center justify-center shadow-lime group-hover:scale-110 transition-transform">
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="w-8 h-8 rounded-full bg-[#16464A] text-[#C8F36A] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-[#C8F36A] transition-colors font-heading mb-2 leading-snug">
                      {cat.name}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans line-clamp-2">
                      {cat.desc}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-white/10 flex items-center justify-between text-xs sm:text-sm font-bold text-[#C8F36A]">
                    <span>Explore Opportunities</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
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

export default CategoriesSection;
