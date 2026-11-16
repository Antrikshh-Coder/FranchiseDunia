'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { OpportunityCard } from '../../components/opportunities/OpportunityCard';
import { EnquiryModal } from '../../components/opportunities/EnquiryModal';
import { api } from '../../services/api';
import { Search, Filter, Sparkles, Building2, Store, Users2, Calendar, RefreshCcw } from 'lucide-react';

function OpportunitiesContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const initialIndustry = searchParams.get('industry') || 'All';
  const initialLocation = searchParams.get('location') || '';

  const [activeTab, setActiveTab] = useState<'all' | 'franchises' | 'businesses' | 'partnerships'>('all');
  const [keyword, setKeyword] = useState(initialQ);
  const [industry, setIndustry] = useState(initialIndustry);
  const [location, setLocation] = useState(initialLocation);

  const [franchises, setFranchises] = useState<any[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [partnerships, setPartnerships] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEnquiry, setSelectedEnquiry] = useState<any | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [fRes, bRes, pRes] = await Promise.all([
        api.getFranchises({ q: keyword, industry: industry !== 'All' ? industry : undefined, location }),
        api.getBusinessSales({ q: keyword, industry: industry !== 'All' ? industry : undefined, city: location }),
        api.getPartnerships({ q: keyword, industry: industry !== 'All' ? industry : undefined, city: location }),
      ]);
      if (fRes?.success) setFranchises(fRes.data);
      if (bRes?.success) setBusinesses(bRes.data);
      if (pRes?.success) setPartnerships(pRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [industry, activeTab]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  const clearFilters = () => {
    setKeyword('');
    setIndustry('All');
    setLocation('');
    fetchData();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-gold/10 text-brand-gold text-xs font-semibold uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>UNIFIED MARKETPLACE DISCOVERY</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-heading tracking-tight">
          Explore Business Opportunities
        </h1>
        <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-2xl">
          Browse verified franchise brands, established businesses for sale, and joint venture partnerships across India.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="p-4 rounded-3xl glass-panel border border-slate-800 mb-8 shadow-card">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-brand-deep border border-slate-700">
            <Search className="w-4 h-4 text-brand-gold shrink-0" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Keyword, brand name..."
              className="bg-transparent text-sm text-white focus:outline-none w-full placeholder-slate-400"
            />
          </div>

          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-brand-deep border border-slate-700">
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City (e.g. Pune, Delhi)..."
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
              <option value="Food & Beverage">Food & Beverage</option>
              <option value="Retail & Eyewear">Retail & FMCG</option>
              <option value="Education & Childcare">Education</option>
              <option value="Beauty & Wellness">Beauty & Wellness</option>
              <option value="Technology & Services">Tech & Services</option>
              <option value="Healthcare & Biotech">Healthcare</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg transition-all"
            >
              Apply Filters
            </button>
            <button
              type="button"
              onClick={clearFilters}
              title="Reset filters"
              className="p-2.5 rounded-xl glass-panel border border-slate-700 hover:border-brand-gold text-slate-300 hover:text-white"
            >
              <RefreshCcw className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Type Selector Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar border-b border-slate-800">
        <button
          onClick={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'all'
              ? 'bg-gold-gradient text-brand-deep shadow-gold'
              : 'glass-panel text-slate-300 hover:text-white'
          }`}
        >
          All Types ({franchises.length + businesses.length + partnerships.length})
        </button>
        <button
          onClick={() => setActiveTab('franchises')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'franchises'
              ? 'bg-gold-gradient text-brand-deep shadow-gold'
              : 'glass-panel text-slate-300 hover:text-white'
          }`}
        >
          Franchise Brands ({franchises.length})
        </button>
        <button
          onClick={() => setActiveTab('businesses')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'businesses'
              ? 'bg-gold-gradient text-brand-deep shadow-gold'
              : 'glass-panel text-slate-300 hover:text-white'
          }`}
        >
          Businesses for Sale ({businesses.length})
        </button>
        <button
          onClick={() => setActiveTab('partnerships')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            activeTab === 'partnerships'
              ? 'bg-gold-gradient text-brand-deep shadow-gold'
              : 'glass-panel text-slate-300 hover:text-white'
          }`}
        >
          Joint Ventures ({partnerships.length})
        </button>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="w-10 h-10 border-2 border-brand-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-slate-400">Loading opportunities...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(activeTab === 'all' || activeTab === 'franchises') &&
            franchises.map((item) => (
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
                onEnquire={() => setSelectedEnquiry({ ...item, listingType: 'FranchiseListing' })}
              />
            ))}

          {(activeTab === 'all' || activeTab === 'businesses') &&
            businesses.map((item) => (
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
                onEnquire={() => setSelectedEnquiry({ ...item, listingType: 'BusinessListing' })}
              />
            ))}

          {(activeTab === 'all' || activeTab === 'partnerships') &&
            partnerships.map((item) => (
              <OpportunityCard
                key={item._id}
                id={item._id}
                type="partnership"
                title={item.title}
                industry={item.industry}
                location={`${item.location?.city}, ${item.location?.state}`}
                capitalRequired={item.capitalRequired}
                image="https://images.unsplash.com/photo-1557804506-669a67965ba0?w=800"
                verified={true}
                featured={item.featured}
                onEnquire={() => setSelectedEnquiry({ ...item, listingType: 'PartnershipListing' })}
              />
            ))}
        </div>
      )}

      {/* Empty state */}
      {!loading &&
        franchises.length === 0 &&
        businesses.length === 0 &&
        partnerships.length === 0 && (
          <div className="py-20 text-center rounded-3xl glass-panel p-8">
            <Building2 className="w-12 h-12 text-slate-500 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No opportunities found</h3>
            <p className="text-slate-400 text-sm max-w-md mx-auto mb-6">
              Try adjusting your search criteria or clear your current filters to view all available listings.
            </p>
            <button
              onClick={clearFilters}
              className="px-6 py-2.5 rounded-full bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold"
            >
              Clear Filters
            </button>
          </div>
        )}

      {/* Enquiry Modal */}
      {selectedEnquiry && (
        <EnquiryModal
          isOpen={!!selectedEnquiry}
          onClose={() => setSelectedEnquiry(null)}
          listingId={selectedEnquiry._id}
          listingTitle={selectedEnquiry.title}
          listingType={selectedEnquiry.listingType}
          brandName={selectedEnquiry.brand?.name || selectedEnquiry.businessName}
        />
      )}
    </div>
  );
}

export default function OpportunitiesPage() {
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
          <OpportunitiesContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
