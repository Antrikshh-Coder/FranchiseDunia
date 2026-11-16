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
  Building2,
  MapPin,
  IndianRupee,
  ShieldCheck,
  Bookmark,
  Calendar,
  Layers,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowLeft,
  Share2,
  ExternalLink,
  FileText,
} from 'lucide-react';

export default function FranchiseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const { savedIds, toggleSave } = useAuth();

  const [franchise, setFranchise] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await api.getFranchiseById(id);
        if (res?.success && res.data) {
          setFranchise(res.data);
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

  if (!franchise) {
    return (
      <div className="min-h-screen bg-brand-deep flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Franchise Listing Not Found</h2>
          <p className="text-slate-400 text-sm mb-6">The opportunity you are looking for may have been updated or unlisted.</p>
          <Link href="/franchises" className="px-6 py-2.5 rounded-full bg-gold-gradient text-brand-deep font-bold text-sm">
            Browse All Franchises
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const isSaved = savedIds.includes(franchise._id);
  const brand = franchise.brand || {};
  const images = franchise.images?.length
    ? franchise.images
    : ['https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800'];

  const formatLakhs = (val: number) => `₹${(val / 100000).toFixed(1)} Lakhs`;

  return (
    <div className="min-h-screen bg-brand-deep text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back Nav */}
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-brand-gold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Listings</span>
            </button>

            <div className="flex items-center gap-3">
              <button
                onClick={() => toggleSave(franchise._id, 'FranchiseListing')}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass-panel border text-xs font-semibold transition-colors ${
                  isSaved
                    ? 'border-brand-gold text-brand-gold bg-brand-gold/10'
                    : 'border-slate-700 text-slate-300 hover:text-brand-gold'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? 'Saved' : 'Save Listing'}</span>
              </button>
            </div>
          </div>

          {/* Hero Header Card */}
          <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 mb-8 bg-brand-surface/40">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                {brand.logo && (
                  <div className="w-20 h-20 rounded-2xl bg-brand-deep p-1.5 border border-brand-gold/40 shadow-card shrink-0">
                    <img src={brand.logo} alt={brand.name} className="w-full h-full object-cover rounded-xl" />
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-brand-gold uppercase tracking-wider">
                      {franchise.industry}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-slate-600" />
                    <span className="text-xs text-slate-400 font-medium">
                      {franchise.businessModel} Model
                    </span>
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                      <ShieldCheck className="w-3 h-3" />
                      <span>Verified Brand</span>
                    </span>
                  </div>

                  <h1 className="text-2xl sm:text-4xl font-extrabold text-white font-heading">
                    {franchise.title}
                  </h1>

                  <p className="text-sm text-slate-400 mt-1">
                    Operated by {brand.registeredCompanyName || brand.name || 'Brand Parent Company'}
                  </p>
                </div>
              </div>

              {/* Top CTA */}
              <button
                onClick={() => setIsEnquiryOpen(true)}
                className="w-full md:w-auto px-8 py-3.5 rounded-full bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold-lg hover:shadow-gold hover:scale-105 active:scale-95 transition-all text-center"
              >
                Express Interest & Enquire
              </button>
            </div>
          </div>

          {/* Main Grid: Left Content (8 cols), Right Financials Sticky (4 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              {/* Image Gallery */}
              <div className="rounded-3xl glass-panel overflow-hidden border border-slate-800">
                <div className="h-72 sm:h-96 w-full relative">
                  <img
                    src={images[activeImage]}
                    alt="Franchise Preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                {images.length > 1 && (
                  <div className="p-3 bg-brand-deep/80 flex items-center gap-3 overflow-x-auto">
                    {images.map((img: string, i: number) => (
                      <button
                        key={i}
                        onClick={() => setActiveImage(i)}
                        className={`w-20 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                          activeImage === i ? 'border-brand-gold scale-105' : 'border-transparent opacity-60'
                        }`}
                      >
                        <img src={img} alt="Thumb" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Detailed Description */}
              <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-4">
                <h2 className="text-xl font-bold text-white font-heading">Opportunity Overview</h2>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {franchise.description}
                </p>
              </div>

              {/* Support & Training Package */}
              <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800">
                <h2 className="text-xl font-bold text-white font-heading mb-4">
                  Brand Support & Systems Provided
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {franchise.supportProvided?.map((item: string, i: number) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-brand-deep/60 border border-slate-800">
                      <CheckCircle2 className="w-5 h-5 text-brand-gold shrink-0" />
                      <span className="text-xs sm:text-sm font-medium text-slate-200">{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Target Territories / Expansion Cities */}
              <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800">
                <h2 className="text-xl font-bold text-white font-heading mb-4">
                  Target Expansion Territories
                </h2>
                <div className="flex flex-wrap gap-2">
                  {franchise.availableLocations?.map((loc: string, i: number) => (
                    <span
                      key={i}
                      className="px-3.5 py-1.5 rounded-full bg-brand-surface border border-slate-700 text-xs font-semibold text-slate-300 flex items-center gap-1.5"
                    >
                      <MapPin className="w-3.5 h-3.5 text-brand-gold" />
                      <span>{loc}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Verification Audit Scope */}
              <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-emerald-500/20 bg-emerald-950/10">
                <div className="flex items-center gap-2 mb-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <h2 className="text-lg font-bold text-white font-heading">
                    Completed Franchise Verification Checks
                  </h2>
                </div>
                <div className="space-y-2">
                  {franchise.verificationScope?.map((check: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-emerald-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>{check}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Financial Matrix & Direct Sticky Form */}
            <div className="lg:col-span-4 space-y-6">
              <div className="sticky top-28 p-6 rounded-3xl glass-card-gold shadow-gold-lg border border-brand-gold/30 space-y-6">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Total Estimated Capex
                  </span>
                  <div className="text-3xl font-extrabold text-gold-gradient font-heading">
                    {formatLakhs(franchise.investmentRange?.min)} – {formatLakhs(franchise.investmentRange?.max)}
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-700/60 text-xs">
                  <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                    <span className="text-slate-400">One-time Franchise Fee</span>
                    <span className="font-bold text-white">{formatLakhs(franchise.franchiseFee)}</span>
                  </div>

                  <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                    <span className="text-slate-400">Monthly Royalty</span>
                    <span className="font-bold text-brand-gold">{franchise.royaltyPercentage}% of Gross Sales</span>
                  </div>

                  <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                    <span className="text-slate-400">Space Required</span>
                    <span className="font-bold text-white">
                      {franchise.spaceRequired?.minSqft} – {franchise.spaceRequired?.maxSqft} Sq.Ft
                    </span>
                  </div>

                  <div className="flex items-center justify-between py-1.5 border-b border-slate-800">
                    <span className="text-slate-400">Operating Model</span>
                    <span className="font-bold text-white">{franchise.businessModel}</span>
                  </div>

                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-slate-400">Estimated Payback Period</span>
                    <span className="font-bold text-emerald-400">{franchise.expectedRoiMonths} Months</span>
                  </div>
                </div>

                <button
                  onClick={() => setIsEnquiryOpen(true)}
                  className="w-full py-3.5 rounded-2xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg hover:brightness-105 active:scale-95 transition-all text-center block"
                >
                  Contact Brand Franchisor
                </button>

                <p className="text-[11px] text-slate-400 text-center leading-relaxed">
                  Direct connection with authorized brand franchising representatives. No intermediary brokerage.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Enquiry Modal */}
      {isEnquiryOpen && (
        <EnquiryModal
          isOpen={isEnquiryOpen}
          onClose={() => setIsEnquiryOpen(false)}
          listingId={franchise._id}
          listingTitle={franchise.title}
          listingType="FranchiseListing"
          brandName={brand.name}
        />
      )}

      <Footer />
    </div>
  );
}

