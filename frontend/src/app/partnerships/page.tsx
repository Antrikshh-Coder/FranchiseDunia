'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { OpportunityCard } from '../../components/opportunities/OpportunityCard';
import { EnquiryModal } from '../../components/opportunities/EnquiryModal';
import { api } from '../../services/api';
import { Users2, Search, Filter, Sparkles } from 'lucide-react';

export default function PartnershipsPage() {
  const [partnerships, setPartnerships] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEnquiry, setSelectedEnquiry] = useState<any | null>(null);
  const [typeFilter, setTypeFilter] = useState('All');

  const fetchPartnerships = async () => {
    setLoading(true);
    try {
      const res = await api.getPartnerships({ type: typeFilter !== 'All' ? typeFilter : undefined });
      if (res?.success && res.data) {
        setPartnerships(res.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartnerships();
  }, [typeFilter]);

  return (
    <div className="min-h-screen bg-brand-deep text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-gold/10 text-brand-gold text-xs font-semibold uppercase tracking-wider mb-2">
              <Users2 className="w-3.5 h-3.5" />
              <span>STRATEGIC CO-FOUNDING & CAPITAL</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-heading tracking-tight">
              Joint Ventures & Partnerships
            </h1>
            <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-2xl">
              Connect with established founders seeking strategic equity partners, regional distributors, and contract manufacturing joint ventures.
            </p>
          </div>

          {/* Type Selector Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
            {['All', 'Joint Venture', 'Strategic Partnership', 'Distribution Partner', 'Equity Partner'].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  typeFilter === t
                    ? 'bg-gold-gradient text-brand-deep shadow-gold'
                    : 'glass-panel text-slate-300 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Grid */}
          {loading ? (
            <div className="py-20 text-center">
              <div className="w-10 h-10 border-2 border-brand-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {partnerships.map((item) => (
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
                  onEnquire={() => setSelectedEnquiry(item)}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {selectedEnquiry && (
        <EnquiryModal
          isOpen={!!selectedEnquiry}
          onClose={() => setSelectedEnquiry(null)}
          listingId={selectedEnquiry._id}
          listingTitle={selectedEnquiry.title}
          listingType="PartnershipListing"
          brandName="Joint Venture Partner"
        />
      )}

      <Footer />
    </div>
  );
}

