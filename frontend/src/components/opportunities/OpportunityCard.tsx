'use client';

import React from 'react';
import Link from 'next/link';
import {
  MapPin,
  ShieldCheck,
  Bookmark,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export interface OpportunityCardProps {
  id: string;
  type: 'franchise' | 'business' | 'partnership';
  title: string;
  slug?: string;
  brandName?: string;
  brandLogo?: string;
  industry: string;
  category?: string;
  location: string;
  investmentAmount?: string;
  askingPrice?: number;
  capitalRequired?: number;
  roiMonths?: number;
  spaceRequired?: string;
  businessModel?: string; // FOCO, FOFO
  isConfidential?: boolean;
  confidentialLabel?: string;
  image?: string;
  verified?: boolean;
  featured?: boolean;
  viewsCount?: number;
  enquiriesCount?: number;
  theme?: 'dark' | 'light';
  onEnquire?: () => void;
}

export const OpportunityCard: React.FC<OpportunityCardProps> = ({
  id,
  type,
  title,
  slug,
  brandName,
  brandLogo,
  industry,
  location,
  investmentAmount,
  askingPrice,
  capitalRequired,
  spaceRequired,
  businessModel,
  isConfidential,
  confidentialLabel,
  image,
  verified = true,
  featured = false,
  theme = 'light',
  onEnquire,
}) => {
  const { savedIds, toggleSave } = useAuth();
  const isSaved = savedIds.includes(id);

  const detailUrl =
    type === 'franchise'
      ? `/franchises/${slug || id}`
      : type === 'business'
      ? `/business-for-sale/${id}`
      : `/partnerships/${id}`;

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const listingType =
      type === 'franchise' ? 'FranchiseListing' : type === 'business' ? 'BusinessListing' : 'PartnershipListing';
    toggleSave(id, listingType);
  };

  const formatINR = (val?: number) => {
    if (!val) return 'Contact for details';
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)} Lakhs`;
    return `₹${val.toLocaleString('en-IN')}`;
  };

  const isLight = theme === 'light';

  return (
    <div
      className={`group relative flex flex-col rounded-[32px] overflow-hidden transition-all duration-300 ${
        isLight
          ? 'bg-white border border-slate-200/90 shadow-sm hover:shadow-2xl hover:border-[#16464A]'
          : 'bg-[#092C32] border border-[#16464A] hover:border-[#C8F36A]/50 shadow-card'
      } hover:-translate-y-2`}
    >
      {/* Top Media / Thumbnail (Large 54 height) */}
      <div className="relative h-56 w-full overflow-hidden bg-[#092C32]">
        <img
          src={
            image ||
            'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800'
          }
          alt={title}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div
          className={`absolute inset-0 ${
            isLight
              ? 'bg-gradient-to-t from-black/50 via-transparent to-transparent'
              : 'bg-gradient-to-t from-[#062329] via-[#062329]/30 to-transparent'
          }`}
        />

        {/* Featured Ribbon */}
        {featured && (
          <div className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-[#C8F36A] text-[#062329] text-xs font-extrabold uppercase tracking-wider shadow-lime">
            Featured
          </div>
        )}

        {/* Confidential Badge */}
        {isConfidential && (
          <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-[#062329]/95 border border-slate-700 text-slate-200 text-xs font-bold">
            Confidential Sale
          </div>
        )}

        {/* Bookmark Action */}
        <button
          onClick={handleBookmark}
          title={isSaved ? 'Remove from saved' : 'Save opportunity'}
          aria-label={isSaved ? 'Remove from saved' : 'Save opportunity'}
          className={`absolute top-4 right-4 p-2.5 rounded-full transition-colors ${
            isLight
              ? 'bg-white/95 hover:bg-white text-slate-700 hover:text-[#092C32] shadow-md'
              : 'bg-[#062329]/80 border border-[#16464A] hover:border-[#C8F36A] text-slate-300 hover:text-[#C8F36A]'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-[#C8F36A] text-[#C8F36A]' : ''}`} />
        </button>

        {/* Brand Logo floating badge */}
        {brandLogo && (
          <div
            className={`absolute -bottom-4 left-6 w-14 h-14 rounded-2xl p-1.5 border shadow-xl overflow-hidden ${
              isLight ? 'bg-white border-slate-200' : 'bg-[#092C32] border-[#16464A]'
            }`}
          >
            <img src={brandLogo} alt={brandName || 'Brand'} className="w-full h-full object-cover rounded-xl" />
          </div>
        )}
      </div>

      {/* Card Body (p-7 internal padding) */}
      <div className={`p-7 flex-1 flex flex-col justify-between ${brandLogo ? 'pt-7' : 'pt-5'}`}>
        <div>
          {/* Metadata Row (13-14px) */}
          <div className="flex items-center justify-between text-xs sm:text-sm mb-3">
            <span
              className={`font-bold uppercase tracking-wider ${
                isLight ? 'text-[#092C32]' : 'text-[#C8F36A]'
              }`}
            >
              {industry}
            </span>
            {verified && (
              <span className="flex items-center gap-1.5 text-[#092C32] font-bold">
                <ShieldCheck className="w-4 h-4 text-[#9ECB4A]" />
                <span>Verified</span>
              </span>
            )}
          </div>

          {/* Title (23–26px Scale) */}
          <Link
            href={detailUrl}
            className={`block transition-colors ${
              isLight
                ? 'group-hover:text-[#092C32] text-[#102E32]'
                : 'group-hover:text-[#C8F36A] text-white'
            }`}
          >
            <h3 className="text-xl sm:text-[23px] font-bold line-clamp-2 leading-snug font-heading mb-2">
              {isConfidential && confidentialLabel ? confidentialLabel : title}
            </h3>
          </Link>

          {/* Location (14px) */}
          <div
            className={`flex items-center gap-1.5 text-sm ${
              isLight ? 'text-[#526268]' : 'text-slate-300'
            }`}
          >
            <MapPin className="w-4 h-4 text-[#9ECB4A] shrink-0" />
            <span className="truncate">{location}</span>
          </div>

          {/* Key Parameters Matrix */}
          <div
            className={`grid grid-cols-2 gap-3 mt-5 pt-4 border-t ${
              isLight ? 'border-slate-100' : 'border-[#16464A]'
            }`}
          >
            <div>
              <span className="block text-xs uppercase font-extrabold text-[#526268] mb-1">
                {type === 'business' ? 'Asking Price' : type === 'partnership' ? 'Capital Needed' : 'Investment Range'}
              </span>
              <span
                className={`font-extrabold text-lg sm:text-xl font-heading ${
                  isLight ? 'text-[#092C32]' : 'text-[#C8F36A]'
                }`}
              >
                {type === 'business'
                  ? formatINR(askingPrice)
                  : type === 'partnership'
                  ? formatINR(capitalRequired)
                  : investmentAmount || '₹15L – ₹30L'}
              </span>
            </div>

            <div>
              <span className="block text-xs uppercase font-extrabold text-[#526268] mb-1">
                {type === 'franchise' ? 'Model & Format' : type === 'business' ? 'Business Type' : 'JV Structure'}
              </span>
              <span className={`font-bold text-sm sm:text-base ${isLight ? 'text-[#102E32]' : 'text-slate-200'}`}>
                {type === 'franchise'
                  ? `${businessModel || 'FOFO'} • ${spaceRequired || '200 sq.ft'}`
                  : type === 'business'
                  ? 'Running Enterprise'
                  : 'Strategic JV'}
              </span>
            </div>
          </div>
        </div>

        {/* Card Footer Actions (15px font) */}
        <div
          className={`flex items-center gap-3 mt-7 pt-5 border-t ${
            isLight ? 'border-slate-100' : 'border-[#16464A]'
          }`}
        >
          <Link
            href={detailUrl}
            className={`flex-1 py-3 px-4 rounded-full text-center text-sm sm:text-[15px] font-bold transition-all flex items-center justify-center gap-2 ${
              isLight
                ? 'bg-slate-50 border border-slate-200 text-[#102E32] hover:bg-slate-100'
                : 'bg-[#16464A]/70 border border-[#16464A] text-white hover:text-[#C8F36A]'
            }`}
          >
            <span>View Details</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          {onEnquire ? (
            <button
              onClick={onEnquire}
              className="py-3 px-5 rounded-full bg-[#C8F36A] hover:bg-[#D9F995] text-[#062329] text-sm sm:text-[15px] font-extrabold shadow-lime transition-all"
            >
              Enquire
            </button>
          ) : (
            <Link
              href={detailUrl}
              className="py-3 px-5 rounded-full bg-[#C8F36A] hover:bg-[#D9F995] text-[#062329] text-sm sm:text-[15px] font-extrabold shadow-lime transition-all"
            >
              Connect
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default OpportunityCard;
