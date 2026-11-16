'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { OpportunityCard } from '../opportunities/OpportunityCard';
import { EnquiryModal } from '../opportunities/EnquiryModal';
import { api } from '../../services/api';

export const FeaturedFranchises: React.FC = () => {
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'franchise' | 'business' | 'partnership'>('all');
  const [selectedListing, setSelectedListing] = useState<any | null>(null);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const [franchisesRes, businessRes, partnershipsRes] = await Promise.all([
          api.getFranchises({ limit: 4, featured: 'true' }),
          api.getBusinessSales({ limit: 2 }),
          api.getPartnerships({ limit: 2 }),
        ]);

        const combined: any[] = [];
        if (franchisesRes?.success && franchisesRes.data) {
          combined.push(...franchisesRes.data.map((f: any) => ({ ...f, cardType: 'franchise' })));
        }
        if (businessRes?.success && businessRes.data) {
          combined.push(...businessRes.data.map((b: any) => ({ ...b, cardType: 'business' })));
        }
        if (partnershipsRes?.success && partnershipsRes.data) {
          combined.push(...partnershipsRes.data.map((p: any) => ({ ...p, cardType: 'partnership' })));
        }

        setOpportunities(combined);
      } catch (err) {
        // Fallback handled
      }
    };
    fetchAllData();
  }, []);

  const filtered = activeTab === 'all'
    ? opportunities
    : opportunities.filter((o) => o.cardType === activeTab);

  return (
    <section className="py-24 sm:py-28 relative bg-white border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-8 lg:px-12">
        {/* Section Header (38-48px typography scale) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E5FCC2] text-[#062329] text-xs sm:text-sm font-bold uppercase tracking-wider mb-3.5 font-heading">
              <Sparkles className="w-4 h-4 text-[#062329]" />
              <span>OPPORTUNITY MARKETPLACE</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#102E32] font-heading tracking-tight leading-tight">
              Discover Opportunities That Move You Forward.
            </h2>
            <p className="text-base sm:text-lg text-[#526268] mt-4 font-sans leading-relaxed">
              Find the right franchise, discover an existing running business, or connect with potential co-investors.
            </p>
          </div>

          <Link
            href="/opportunities"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#092C32] text-white hover:bg-[#16464A] font-bold text-sm sm:text-[15px] transition-all shadow-md group shrink-0"
          >
            <span>View All Opportunities</span>
            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform text-[#C8F36A]" />
          </Link>
        </div>

        {/* Filter Tabs (15-16px font) */}
        <div className="flex items-center gap-3 overflow-x-auto pb-4 mb-10 no-scrollbar">
          {[
            { id: 'all', label: 'All Opportunities' },
            { id: 'franchise', label: 'Franchise Opportunities' },
            { id: 'business', label: 'Businesses for Sale' },
            { id: 'partnership', label: 'Partnerships & JVs' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-2.5 rounded-full text-sm sm:text-[15px] font-extrabold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-[#C8F36A] text-[#062329] shadow-lime'
                  : 'bg-[#F8FAF7] border border-slate-200 text-[#526268] hover:text-[#102E32] hover:border-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Cards Grid (3 Columns on Large Desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((item) => {
            const isFranchise = item.cardType === 'franchise';
            const isBusiness = item.cardType === 'business';

            return (
              <OpportunityCard
                key={item._id}
                id={item._id}
                type={item.cardType}
                title={item.title}
                slug={item.slug}
                brandName={item.brand?.name || item.brandName}
                brandLogo={item.brand?.logo || item.brandLogo}
                industry={item.industry}
                location={
                  isFranchise
                    ? item.availableLocations ? item.availableLocations.slice(0, 3).join(', ') : 'Pan India'
                    : `${item.location?.city || 'India'}, ${item.location?.state || ''}`
                }
                investmentAmount={
                  isFranchise
                    ? `₹${(item.investmentRange?.min / 100000).toFixed(0)}L – ₹${(item.investmentRange?.max / 100000).toFixed(0)}L`
                    : undefined
                }
                askingPrice={isBusiness ? item.askingPrice : undefined}
                capitalRequired={item.cardType === 'partnership' ? item.capitalRequired : undefined}
                businessModel={item.businessModel}
                spaceRequired={
                  isFranchise
                    ? `${item.spaceRequired?.minSqft || 200}-${item.spaceRequired?.maxSqft || 500} sq.ft`
                    : undefined
                }
                image={item.images?.[0]}
                verified={true}
                featured={item.featured}
                theme="light"
                onEnquire={() => setSelectedListing(item)}
              />
            );
          })}
        </div>

        {/* Enquiry Modal */}
        {selectedListing && (
          <EnquiryModal
            isOpen={!!selectedListing}
            onClose={() => setSelectedListing(null)}
            listingId={selectedListing._id}
            listingTitle={selectedListing.title}
            listingType={
              selectedListing.cardType === 'business'
                ? 'BusinessListing'
                : selectedListing.cardType === 'partnership'
                ? 'PartnershipListing'
                : 'FranchiseListing'
            }
            brandName={selectedListing.brand?.name || selectedListing.brandName}
          />
        )}
      </div>
    </section>
  );
};

export default FeaturedFranchises;
