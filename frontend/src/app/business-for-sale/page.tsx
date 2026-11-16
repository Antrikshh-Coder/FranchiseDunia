'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { OpportunityCard } from '../../components/opportunities/OpportunityCard';
import { EnquiryModal } from '../../components/opportunities/EnquiryModal';
import { api } from '../../services/api';
import { Store, Search, Filter, ShieldCheck, RefreshCcw } from 'lucide-react';

function BusinessForSaleContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const initialIndustry = searchParams.get('industry') || 'All';
  const initialCity = searchParams.get('city') || '';

  const [keyword, setKeyword] = useState(initialQ);
  const [industry, setIndustry] = useState(initialIndustry);
  const [city, setCity] = useState(initialCity);
  const [maxPrice, setMaxPrice] = useState('All');
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEnquiry, setSelectedEnquiry] = useState<any | null>(null);

  const fetchBusinesses = async () => {
    setLoading(true);
    try {
      const res = await api.getBusinessSales({
        q: keyword,
        industry: industry !== 'All' ? industry : undefined,
        city,
        maxPrice: maxPrice !== 'All' ? maxPrice : undefined,
      });
      if (res?.success && res.data) {
        setBusinesses(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinesses();
  }, [industry, maxPrice]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchBusinesses();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-gold/10 text-brand-gold text-xs font-semibold uppercase tracking-wider mb-2">
          <Store className="w-3.5 h-3.5" />
          <span>SME ACQUISITIONS MARKETPLACE</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-heading tracking-tight">
          Businesses for Sale
        </h1>
        <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-2xl">
          Buy existing profitable enterprises with proven product-market fit, trained workforce, active vendor contracts, and recurring revenue.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-3xl glass-panel border border-slate-800 mb-8 shadow-card">
        <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-brand-deep border border-slate-700">
            <Search className="w-4 h-4 text-brand-gold shrink-0" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Business title or sector..."
              className="bg-transparent text-sm text-white focus:outline-none w-full placeholder-slate-400"
            />
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-brand-deep border border-slate-700">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="City (e.g. Bengaluru, Mumbai)..."
              className="bg-transparent text-sm text-white focus:outline-none w-full placeholder-slate-400"
            />
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-brand-deep border border-slate-700">
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="bg-transparent text-sm text-white focus:outline-none w-full cursor-pointer [&>option]:bg-brand-deep"
            >
              <option value="All">All Industries</option>
              <option value="Food & Beverage">Food & Beverage</option>
              <option value="Technology & Services">Tech & Marketing Agencies</option>
              <option value="Health & Fitness">Health & Fitness</option>
              <option value="Retail & Supermarket">Retail & Supermarket</option>
            </select>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-brand-deep border border-slate-700">
            <select
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="bg-transparent text-sm text-white focus:outline-none w-full cursor-pointer [&>option]:bg-brand-deep"
            >
              <option value="All">Any Asking Price</option>
              <option value="5000000">Under ₹50 Lakhs</option>
              <option value="10000000">Under ₹1 Crore</option>
              <option value="25000000">Under ₹2.5 Crores</option>
            </select>
          </div>

          <button
            type="submit"
            className="py-2.5 px-6 rounded-xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg transition-all"
          >
            Search Listings
          </button>
        </form>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="w-10 h-10 border-2 border-brand-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-slate-400">Loading business listings...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {businesses.map((item) => (
            <OpportunityCard
              key={item._id}
              id={item._id}
              type="business"
              title={item.title}
              industry={item.industry}
              location={`${item.location?.city}, ${item.location?.state}`}
              askingPrice={item.askingPrice}
              isConfidential={item.isConfidential}
              confidentialLabel={item.confidentialLabel}
              image={item.images?.[0]}
              verified={true}
              featured={item.featured}
              onEnquire={() => setSelectedEnquiry(item)}
            />
          ))}
        </div>
      )}

      {selectedEnquiry && (
        <EnquiryModal
          isOpen={!!selectedEnquiry}
          onClose={() => setSelectedEnquiry(null)}
          listingId={selectedEnquiry._id}
          listingTitle={selectedEnquiry.title}
          listingType="BusinessListing"
          brandName={selectedEnquiry.confidentialLabel || selectedEnquiry.businessName}
        />
      )}
    </div>
  );
}

export default function BusinessForSalePage() {
  return (
    <div className="min-h-screen bg-brand-deep text-slate-100 flex flex-col">
      <Navbar />
      <main className="flex-1 pt-28 pb-20">
        <Suspense
          fallback={
            <div className="py-20 text-center">
              <div className="w-10 h-10 border-2 border-brand-gold border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          }
        >
          <BusinessForSaleContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
