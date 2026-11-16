'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { api } from '../../services/api';
import { Building2, ShieldCheck, MapPin, Search, ArrowRight, Store, ExternalLink } from 'lucide-react';

export default function BrandsPage() {
  const [brands, setBrands] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [keyword, setKeyword] = useState('');

  const fetchBrands = async () => {
    setLoading(true);
    try {
      const res = await api.getBrands({ q: keyword });
      if (res?.success && res.data) {
        setBrands(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBrands();
  };

  return (
    <div className="min-h-screen bg-brand-deep text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-gold/10 text-brand-gold text-xs font-semibold uppercase tracking-wider mb-2">
              <Building2 className="w-3.5 h-3.5" />
              <span>VERIFIED CORPORATE DIRECTORY</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-heading tracking-tight">
              Brand Directory
            </h1>
            <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-2xl">
              Verified franchisors and corporate parent entities offering multi-unit and single-unit franchise licenses across India.
            </p>
          </div>

          {/* Search */}
          <div className="max-w-md mb-8">
            <form onSubmit={handleSearch} className="flex items-center gap-2 p-2 rounded-2xl glass-panel border border-slate-700">
              <Search className="w-4 h-4 text-brand-gold ml-2 shrink-0" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Search brand name..."
                className="bg-transparent text-sm text-white focus:outline-none w-full placeholder-slate-400 px-2"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-gold-gradient text-brand-deep font-bold text-xs shadow-gold"
              >
                Search
              </button>
            </form>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="py-20 text-center">
              <div className="w-10 h-10 border-2 border-brand-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {brands.map((b) => (
                <div
                  key={b._id}
                  className="p-6 rounded-3xl glass-panel border border-slate-800 hover:border-brand-gold/40 transition-all flex flex-col justify-between group hover:-translate-y-1 bg-brand-surface/30"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="w-16 h-16 rounded-2xl bg-brand-deep p-1.5 border border-brand-gold/30 shadow-card shrink-0">
                        <img src={b.logo} alt={b.name} className="w-full h-full object-cover rounded-xl" />
                      </div>
                      <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Verified</span>
                      </div>
                    </div>

                    <h3 className="text-xl font-bold text-white group-hover:text-brand-gold transition-colors font-heading">
                      {b.name}
                    </h3>
                    <p className="text-xs text-brand-goldLight italic mt-0.5">"{b.tagline}"</p>

                    <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-3">
                      <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span className="truncate">{b.headquarters}</span>
                    </div>

                    <p className="text-xs text-slate-300 line-clamp-3 mt-3 leading-relaxed">
                      {b.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">Store Network</span>
                      <span className="text-sm font-bold text-white">{b.totalOutlets}+ Outlets</span>
                    </div>

                    <Link
                      href={`/brands/${b.slug || b._id}`}
                      className="px-4 py-2 rounded-xl glass-panel border border-brand-gold/30 hover:border-brand-gold text-xs font-semibold text-brand-gold hover:text-white transition-colors flex items-center gap-1.5"
                    >
                      <span>View Profile</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

