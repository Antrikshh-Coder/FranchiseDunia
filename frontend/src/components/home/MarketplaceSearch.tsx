'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, Briefcase, IndianRupee, ArrowRight, Sparkles } from 'lucide-react';

export const MarketplaceSearch: React.FC = () => {
  const router = useRouter();
  const [keyword, setKeyword] = useState('');
  const [opportunityType, setOpportunityType] = useState('franchises');
  const [industry, setIndustry] = useState('All');
  const [location, setLocation] = useState('');
  const [investmentRange, setInvestmentRange] = useState('All');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    const params = new URLSearchParams();
    if (keyword.trim()) params.set('q', keyword.trim());
    if (industry && industry !== 'All') params.set('industry', industry);
    if (location.trim()) params.set('location', location.trim());
    if (investmentRange && investmentRange !== 'All') {
      if (investmentRange === 'under_15') {
        params.set('maxInvestment', '1500000');
      } else if (investmentRange === '15_30') {
        params.set('minInvestment', '1500000');
        params.set('maxInvestment', '3000000');
      } else if (investmentRange === '30_50') {
        params.set('minInvestment', '3000000');
        params.set('maxInvestment', '5000000');
      } else if (investmentRange === 'above_50') {
        params.set('minInvestment', '5000000');
      }
    }

    let targetPath = '/opportunities';
    if (opportunityType === 'franchises') targetPath = '/franchises';
    else if (opportunityType === 'businesses') targetPath = '/business-for-sale';
    else if (opportunityType === 'partnerships') targetPath = '/partnerships';
    else if (opportunityType === 'events') targetPath = '/events';

    const queryString = params.toString();
    router.push(`${targetPath}${queryString ? `?${queryString}` : ''}`);
  };

  const tabs = [
    { id: 'franchises', label: 'Franchise Opportunities' },
    { id: 'businesses', label: 'Businesses for Sale' },
    { id: 'partnerships', label: 'Partnerships & Joint Ventures' },
    { id: 'events', label: 'Business Events' },
  ];

  return (
    <div className="relative -mt-12 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 z-30">
      <div className="glass-panel rounded-3xl p-5 sm:p-7 shadow-gold-lg border border-brand-gold/35 backdrop-blur-2xl bg-brand-deep/90">
        {/* Section Heading & Category Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-700/60">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-gold" />
            <h2 className="text-xl sm:text-2xl font-bold text-white font-heading tracking-tight">
              Find the Right Opportunity
            </h2>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {tabs.map((tab) => {
              const isSelected = opportunityType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setOpportunityType(tab.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold tracking-wide whitespace-nowrap transition-all duration-200 ${
                    isSelected
                      ? 'bg-gold-gradient text-brand-deep shadow-gold'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search Input Grid */}
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Search Brand or Opportunity Field */}
          <div className="flex items-center gap-2 px-4 py-3.5 rounded-2xl bg-brand-navy/90 border border-slate-700/80 focus-within:border-brand-gold transition-colors">
            <Search className="w-4 h-4 text-brand-gold shrink-0" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Brand or opportunity..."
              className="bg-transparent border-none text-sm text-white placeholder-slate-400 focus:outline-none w-full"
            />
          </div>

          {/* Location Field */}
          <div className="flex items-center gap-2 px-4 py-3.5 rounded-2xl bg-brand-navy/90 border border-slate-700/80 focus-within:border-brand-gold transition-colors">
            <MapPin className="w-4 h-4 text-brand-gold shrink-0" />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (city or state)..."
              className="bg-transparent border-none text-sm text-white placeholder-slate-400 focus:outline-none w-full"
            />
          </div>

          {/* Industry Field */}
          <div className="flex items-center gap-2 px-4 py-3.5 rounded-2xl bg-brand-navy/90 border border-slate-700/80 focus-within:border-brand-gold transition-colors">
            <Briefcase className="w-4 h-4 text-brand-gold shrink-0" />
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="bg-transparent border-none text-sm text-white focus:outline-none w-full cursor-pointer [&>option]:bg-brand-deep [&>option]:text-white"
            >
              <option value="All">All Industries</option>
              <option value="Food & Beverage">Food & Beverage</option>
              <option value="Education & Childcare">Education</option>
              <option value="Healthcare & Biotech">Healthcare</option>
              <option value="Retail & Eyewear">Retail</option>
              <option value="Technology & Services">Technology</option>
              <option value="Beauty & Wellness">Fitness & Wellness</option>
              <option value="Manufacturing">Manufacturing</option>
              <option value="Services">Services</option>
            </select>
          </div>

          {/* Investment Range Field */}
          <div className="flex items-center gap-2 px-4 py-3.5 rounded-2xl bg-brand-navy/90 border border-slate-700/80 focus-within:border-brand-gold transition-colors">
            <IndianRupee className="w-4 h-4 text-brand-gold shrink-0" />
            <select
              value={investmentRange}
              onChange={(e) => setInvestmentRange(e.target.value)}
              className="bg-transparent border-none text-sm text-white focus:outline-none w-full cursor-pointer [&>option]:bg-brand-deep [&>option]:text-white"
            >
              <option value="All">Investment Range</option>
              <option value="under_15">Under ₹15 Lakhs</option>
              <option value="15_30">₹15L – ₹30 Lakhs</option>
              <option value="30_50">₹30L – ₹50 Lakhs</option>
              <option value="above_50">Above ₹50 Lakhs</option>
            </select>
          </div>

          {/* Submit Search CTA */}
          <button
            type="submit"
            className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg hover:scale-[1.02] active:scale-95 transition-all duration-200"
          >
            <span>Explore Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default MarketplaceSearch;
