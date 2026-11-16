'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight, Store, Sparkles } from 'lucide-react';
import { OpportunityCard } from '../opportunities/OpportunityCard';
import { EnquiryModal } from '../opportunities/EnquiryModal';
import { api } from '../../services/api';

export const FeaturedBusinessSales: React.FC = () => {
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [selectedListing, setSelectedListing] = useState<any | null>(null);

  useEffect(() => {
    const fetchSales = async () => {
      try {
        const res = await api.getBusinessSales({ limit: 3 });
        if (res?.success && res.data) {
          setBusinesses(res.data);
        }
      } catch (err) {
        // Fallback handled
      }
    };
    fetchSales();
  }, []);

  return (
    <section className="py-24 sm:py-28 relative bg-[#F8FAF7] border-b border-slate-200">
      <div className="max-w-[1360px] mx-auto px-6 sm:px-8 lg:px-12">
        {/* Section Header (38-48px typography scale) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E5FCC2] text-[#062329] text-xs sm:text-sm font-bold uppercase tracking-wider mb-3.5 font-heading">
              <Store className="w-4 h-4 text-[#062329]" />
              <span>COMMERCIAL ACQUISITIONS</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-extrabold text-[#102E32] font-heading tracking-tight leading-tight">
              Explore Businesses Ready for Their Next Chapter.
            </h2>
            <p className="text-base sm:text-lg text-[#526268] mt-4 font-sans leading-relaxed">
              Acquire revenue-generating, fully operational commercial enterprises with verified assets,
              established customer footfalls, and clear transfer documentation.
            </p>
          </div>

          <Link
            href="/business-for-sale"
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-[#092C32] text-white hover:bg-[#16464A] font-extrabold text-sm sm:text-base transition-all shadow-md group shrink-0"
          >
            <span>Explore Businesses for Sale</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-[#C8F36A]" />
          </Link>
        </div>

        {/* Opportunity Cards Grid (3 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {businesses.map((item) => (
            <OpportunityCard
              key={item._id}
              id={item._id}
              type="business"
              title={item.title}
              industry={item.industry}
              location={`${item.location?.city || 'India'}, ${item.location?.state || ''}`}
              askingPrice={item.askingPrice}
              isConfidential={item.isConfidential}
              confidentialLabel={item.confidentialLabel}
              image={item.images?.[0]}
              verified={true}
              featured={item.featured}
              theme="light"
              onEnquire={() => setSelectedListing(item)}
            />
          ))}
        </div>

        {/* Enquiry Modal */}
        {selectedListing && (
          <EnquiryModal
            isOpen={!!selectedListing}
            onClose={() => setSelectedListing(null)}
            listingId={selectedListing._id}
            listingTitle={selectedListing.title}
            listingType="BusinessListing"
          />
        )}
      </div>
    </section>
  );
};

export default FeaturedBusinessSales;
