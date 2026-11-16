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
  Users2,
  MapPin,
  IndianRupee,
  ShieldCheck,
  Bookmark,
  Target,
  Handshake,
  CheckCircle2,
  ArrowLeft,
  Building,
} from 'lucide-react';

export default function PartnershipDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const { savedIds, toggleSave } = useAuth();

  const [partnership, setPartnership] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await api.getPartnershipById(id);
        if (res?.success && res.data) {
          setPartnership(res.data);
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

  if (!partnership) {
    return (
      <div className="min-h-screen bg-brand-deep flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-2xl font-bold text-white mb-2">Partnership Proposal Not Found</h2>
          <Link href="/partnerships" className="px-6 py-2.5 rounded-full bg-gold-gradient text-brand-deep font-bold text-sm">
            Browse All Partnerships
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const isSaved = savedIds.includes(partnership._id);
  const formatLakhs = (val: number) => (val === 0 ? 'Nil / Asset Contribution' : `₹${(val / 100000).toFixed(1)} Lakhs`);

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
              <span>Back to Partnerships</span>
            </button>

            <button
              onClick={() => toggleSave(partnership._id, 'PartnershipListing')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full glass-panel border text-xs font-semibold transition-colors ${
                isSaved
                  ? 'border-brand-gold text-brand-gold bg-brand-gold/10'
                  : 'border-slate-700 text-slate-300 hover:text-brand-gold'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save Proposal'}</span>
            </button>
          </div>

          {/* Banner Card */}
          <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 mb-8 bg-brand-surface/40">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-bold text-brand-gold uppercase tracking-wider">
                    {partnership.partnershipType}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-slate-600" />
                  <span className="text-xs text-slate-400">{partnership.industry}</span>
                  <span className="w-1 h-1 rounded-full bg-slate-600" />
                  <span className="text-xs text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    <span>{partnership.location?.city}, {partnership.location?.state}</span>
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-extrabold text-white font-heading">
                  {partnership.title}
                </h1>
              </div>

              <button
                onClick={() => setIsEnquiryOpen(true)}
                className="w-full md:w-auto px-8 py-3.5 rounded-full bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold-lg hover:shadow-gold hover:scale-105 active:scale-95 transition-all text-center"
              >
                Submit Proposal / Connect
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-8">
              {/* Offering Description */}
              <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-3">
                <h2 className="text-xl font-bold text-white font-heading flex items-center gap-2">
                  <Handshake className="w-5 h-5 text-brand-gold" />
                  <span>Strategic Offering</span>
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {partnership.offeringDescription}
                </p>
              </div>

              {/* Objectives */}
              <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-3">
                <h2 className="text-xl font-bold text-white font-heading flex items-center gap-2">
                  <Target className="w-5 h-5 text-brand-gold" />
                  <span>Key Growth Objectives</span>
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                  {partnership.objectives}
                </p>
              </div>

              {/* Ideal Partner Profile */}
              <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-3">
                <h2 className="text-xl font-bold text-white font-heading">Target Partner Profile</h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {partnership.targetPartnerProfile}
                </p>
              </div>
            </div>

            {/* Right Financial Sticky */}
            <div className="lg:col-span-4 space-y-6">
              <div className="sticky top-28 p-6 rounded-3xl glass-card-gold shadow-gold-lg border border-brand-gold/30 space-y-6">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Capital Contribution Expected
                  </span>
                  <div className="text-3xl font-extrabold text-gold-gradient font-heading">
                    {formatLakhs(partnership.capitalRequired)}
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-700/60 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-1">Resource & Capability Contribution:</span>
                    <p className="font-semibold text-slate-200 leading-snug">
                      {partnership.requiredContribution}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setIsEnquiryOpen(true)}
                  className="w-full py-3.5 rounded-2xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg hover:brightness-105 active:scale-95 transition-all text-center block"
                >
                  Initiate Discussion
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {isEnquiryOpen && (
        <EnquiryModal
          isOpen={isEnquiryOpen}
          onClose={() => setIsEnquiryOpen(false)}
          listingId={partnership._id}
          listingTitle={partnership.title}
          listingType="PartnershipListing"
          brandName="Partnership Lead"
        />
      )}

      <Footer />
    </div>
  );
}

