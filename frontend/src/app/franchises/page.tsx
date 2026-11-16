'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { OpportunityCard } from '../../components/opportunities/OpportunityCard';
import { EnquiryModal } from '../../components/opportunities/EnquiryModal';
import { api } from '../../services/api';
import { Building2, Search, Filter, Sparkles, RefreshCcw } from 'lucide-react';

function FranchisesContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const initialIndustry = searchParams.get('industry') || 'All';
  const initialLocation = searchParams.get('location') || '';

  const [keyword, setKeyword] = useState(initialQ);
  const [industry, setIndustry] = useState(initialIndustry);
  const [location, setLocation] = useState(initialLocation);
  const [businessModel, setBusinessModel] = useState('All');
  const [franchises, setFranchises] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEnquiry, setSelectedEnquiry] = useState<any | null>(null);

  const fetchFranchises = async () => {
    setLoading(true);
    try {
      const res = await api.getFranchises({
        q: keyword,
        industry: industry !== 'All' ? industry : undefined,
        location,
        businessModel: businessModel !== 'All' ? businessModel : undefined,
      });
      if (res?.success && res.data) {
        setFranchises(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFranchises();
  }, [industry, businessModel]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFranchises();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-gold/10 text-brand-gold text-xs font-semibold uppercase tracking-wider mb-2">
          <Building2 className="w-3.5 h-3.5" />
          <span>FRANCHISE DIRECTORY INDIA</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-heading tracking-tight">
          Franchise Opportunities
        </h1>
        <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-2xl">
          Explore established national brand systems offering FOFO (Franchise Owned Franchise Operated) and FOCO formats across top Indian retail hotspots.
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
              placeholder="Brand name or format..."
              className="bg-transparent text-sm text-white focus:outline-none w-full placeholder-slate-400"
            />
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-brand-deep border border-slate-700">
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City or state..."
              className="bg-transparent text-sm text-white focus:outline-none w-full placeholder-slate-400"
            />
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-brand-deep border border-slate-700">
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="bg-transparent text-sm text-white focus:outline-none w-full cursor-pointer [&>option]:bg-brand-deep"
            >
              <option value="All">All Sectors</option>
              <option value="Food & Beverage">Food & Beverage (QSR)</option>
              <option value="Retail & Eyewear">Retail & FMCG</option>
              <option value="Education & Childcare">Education & Daycare</option>
              <option value="Beauty & Wellness">Beauty & Wellness</option>
              <option value="Gifting & Retail">Gifting & Florist</option>
            </select>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-brand-deep border border-slate-700">
            <select
              value={businessModel}
              onChange={(e) => setBusinessModel(e.target.value)}
              className="bg-transparent text-sm text-white focus:outline-none w-full cursor-pointer [&>option]:bg-brand-deep"
            >
              <option value="All">All Business Models</option>
              <option value="FOFO">FOFO (Franchise Operated)</option>
              <option value="FOCO">FOCO (Company Operated)</option>
              <option value="FICO">FICO (Investor Model)</option>
            </select>
          </div>

          <button
            type="submit"
            className="py-2.5 px-6 rounded-xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg transition-all"
          >
            Filter Brands
          </button>
        </form>
      </div>

      {/* Listings Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="w-10 h-10 border-2 border-brand-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-slate-400">Loading franchise brands...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {franchises.map((item) => (
            <OpportunityCard
              key={item._id}
              id={item._id}
              type="franchise"
              title={item.title}
              slug={item.slug}
              brandName={item.brand?.name || item.brandName}
              brandLogo={item.brand?.logo || item.brandLogo}
              industry={item.industry}
              location={item.availableLocations?.slice(0, 3).join(', ') || 'Pan India'}
              investmentAmount={`₹${(item.investmentRange?.min / 100000).toFixed(0)}L – ₹${(item.investmentRange?.max / 100000).toFixed(0)}L`}
              businessModel={item.businessModel}
              spaceRequired={`${item.spaceRequired?.minSqft || 200}-${item.spaceRequired?.maxSqft || 500} sq.ft`}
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
          listingType="FranchiseListing"
          brandName={selectedEnquiry.brand?.name || selectedEnquiry.brandName}
        />
      )}
    </div>
  );
}

export default function FranchisesPage() {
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
          <FranchisesContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
