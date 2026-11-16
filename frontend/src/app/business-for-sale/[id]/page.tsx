'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Navbar } from '../../../components/layout/Navbar';
import { Footer } from '../../../components/layout/Footer';
import { EnquiryModal } from '../../../components/opportunities/EnquiryModal';
import { api } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import {
  Store,
  MapPin,
  IndianRupee,
  ShieldCheck,
  Bookmark,
  Users,
  CheckCircle2,
  Lock,
  ArrowLeft,
  FileSpreadsheet,
  AlertCircle,
  Building,
} from 'lucide-react';

export default function BusinessSaleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const { savedIds, toggleSave } = useAuth();

  const [business, setBusiness] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await api.getBusinessSaleById(id);
        if (res?.success && res.data) {
          setBusiness(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-deep flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-12 h-12 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen bg-brand-deep flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Business Listing Not Found</h2>
          <Link href="/business-for-sale" className="px-6 py-2.5 rounded-full bg-gold-gradient text-brand-deep font-bold text-sm">
            Browse All Businesses For Sale
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const isSaved = savedIds.includes(business._id);
  const formatINR = (val?: number) => {
    if (!val) return 'Undisclosed';
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Crores`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)} Lakhs`;
    return `₹${val.toLocaleString('en-IN')}`;
  };

  return (
    <div className="min-h-screen bg-brand-deep text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-brand-gold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Acquisitions</span>
            </button>

            <button
              onClick={() => toggleSave(business._id, 'BusinessListing')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass-panel border text-xs font-semibold transition-colors ${
                isSaved
                  ? 'border-brand-gold text-brand-gold bg-brand-gold/10'
                  : 'border-slate-700 text-slate-300 hover:text-brand-gold'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save Acquisition'}</span>
            </button>
          </div>

          {/* Banner Card */}
          <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 mb-8 bg-brand-surface/40">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-bold text-brand-gold uppercase tracking-wider">
                    {business.industry}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-slate-600" />
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>{business.location?.city}, {business.location?.state}</span>
                  </span>
                  {business.isConfidential && (
                    <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 text-[10px] font-bold border border-slate-700">
                      <Lock className="w-3 h-3 text-brand-gold" />
                      <span>Confidential Disclosure</span>
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-4xl font-extrabold text-white font-heading">
                  {business.isConfidential ? business.confidentialLabel : business.title}
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                  Operating History: {business.businessAgeYears} Years Active • {business.employeesCount} Employees
                </p>
              </div>

              <button
                onClick={() => setIsEnquiryOpen(true)}
                className="w-full md:w-auto px-8 py-3.5 rounded-full bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold-lg hover:shadow-gold hover:scale-105 active:scale-95 transition-all text-center"
              >
                Request Confidential P&L / Connect
              </button>
            </div>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              {/* Media image */}
              <div className="rounded-3xl glass-panel overflow-hidden border border-slate-800 h-72 sm:h-96">
                <img
                  src={business.images?.[0] || 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800'}
                  alt={business.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Description */}
              <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-3">
                <h2 className="text-xl font-bold text-white font-heading">Business Overview</h2>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {business.description}
                </p>
              </div>

              {/* Assets & Infrastructure Included */}
              <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-3">
                <h2 className="text-xl font-bold text-white font-heading">Assets & Operating Setup</h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {business.assetsDescription || 'All commercial fixtures, operating machinery, equipment, POS infrastructure, and supplier ties transfer with the sale.'}
                </p>
                <div className="flex items-center gap-2 pt-2 text-xs text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Inventory Included in Asking Price: {business.inventoryIncluded ? 'Yes' : 'No'}</span>
                </div>
              </div>

              {/* Reason for Sale */}
              <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-2">
                <h2 className="text-xl font-bold text-white font-heading">Seller Disclosure / Reason for Divestment</h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {business.reasonForSale}
                </p>
              </div>
            </div>

            {/* Right Financial Sticky */}
            <div className="lg:col-span-4 space-y-6">
              <div className="sticky top-28 p-6 rounded-3xl glass-card-gold shadow-gold-lg border border-brand-gold/30 space-y-6">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Asking Price (Buyout)
                  </span>
                  <div className="text-3xl font-extrabold text-gold-gradient font-heading">
                    {formatINR(business.askingPrice)}
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-700/60 text-xs">
                  <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                    <span className="text-slate-400">Annual Gross Revenue</span>
                    <span className="font-bold text-white">{formatINR(business.annualRevenue)}</span>
                  </div>

                  <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                    <span className="text-slate-400">Annual Net Profit (EBITDA)</span>
                    <span className="font-bold text-emerald-400">{formatINR(business.netProfit)}</span>
                  </div>

                  <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                    <span className="text-slate-400">Staff & Team</span>
                    <span className="font-bold text-white">{business.employeesCount} Trained Members</span>
                  </div>

                  <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                    <span className="text-slate-400">Inventory Handover</span>
                    <span className="font-bold text-white">{business.inventoryIncluded ? 'Included' : 'Excluded'}</span>
                  </div>
                </div>

                <button
                  onClick={() => setIsEnquiryOpen(true)}
                  className="w-full py-3.5 rounded-2xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg hover:brightness-105 active:scale-95 transition-all text-center block"
                >
                  Contact Business Seller
                </button>

                <div className="p-3 rounded-2xl bg-brand-surface border border-slate-700/60 text-[11px] text-slate-400 leading-relaxed">
                  <span className="font-bold text-slate-300 block mb-1">Confidential Deal:</span>
                  Detailed financial records, customer lists, and lease deeds are released upon NDA signature and owner authorization.
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {isEnquiryOpen && (
        <EnquiryModal
          isOpen={isEnquiryOpen}
          onClose={() => setIsEnquiryOpen(false)}
          listingId={business._id}
          listingTitle={business.isConfidential ? business.confidentialLabel : business.title}
          listingType="BusinessListing"
          brandName={business.businessName}
        />
      )}

      <Footer />
    </div>
  );
}

