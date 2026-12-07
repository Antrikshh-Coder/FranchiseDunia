'use client';

import { Globe, Layers, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { DEMO_COUNTRIES } from '@/data/demoMarketplace';

export function HeroSearchBar() {
  const router = useRouter();
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('all');
  const [country, setCountry] = useState('All Countries');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('q', keyword.trim());
    if (category !== 'all') params.set('category', category);
    if (country !== 'All Countries') params.set('country', country);

    const qs = params.toString();
    router.push(qs ? `/explore?${qs}` : '/explore');
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Search opportunities"
      className="glass-nav mt-7 rounded-2xl p-2 shadow-glass"
    >
      <div className="grid gap-2 sm:grid-cols-12 sm:items-center">
        <label className="relative flex items-center sm:col-span-5">
          <span className="sr-only">Keyword</span>
          <Search
            className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Keyword (e.g. coffee, SaaS)"
            className="w-full rounded-xl bg-white/80 py-2.5 pl-9 pr-3 text-sm text-navy-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/40"
          />
        </label>

        <label className="relative flex items-center sm:col-span-3">
          <span className="sr-only">Opportunity category</span>
          <Layers
            className="pointer-events-none absolute left-3 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Opportunity category"
            className="w-full appearance-none rounded-xl bg-white/80 py-2.5 pl-9 pr-3 text-sm text-navy-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/40"
          >
            <option value="all">All Categories</option>
            <option value="franchise">Franchises</option>
            <option value="business_for_sale">Businesses for Sale</option>
            <option value="joint_venture">Joint Ventures</option>
            <option value="strategic_partnership">Partnerships</option>
            <option value="investment">Investments</option>
          </select>
        </label>

        <label className="relative flex items-center sm:col-span-2">
          <span className="sr-only">Country</span>
          <Globe
            className="pointer-events-none absolute left-2.5 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            aria-label="Country"
            className="w-full appearance-none rounded-xl bg-white/80 py-2.5 pl-8 pr-2 text-sm text-navy-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-electric-500/40"
          >
            {DEMO_COUNTRIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          className="sm:col-span-2 rounded-xl bg-gradient-to-r from-royal-600 to-navy-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-500"
        >
          Search
        </button>
      </div>
    </form>
  );
}
