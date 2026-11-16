'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/dashboard/DashboardLayout';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../services/api';
import {
  Store,
  PlusCircle,
  MessageSquare,
  Lock,
  MapPin,
  CheckCircle2,
  X,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';

export default function SellerDashboard() {
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [industry, setIndustry] = useState('Food & Beverage');
  const [city, setCity] = useState('Bengaluru');
  const [askingPrice, setAskingPrice] = useState(4500000);
  const [annualRevenue, setAnnualRevenue] = useState(12000000);
  const [netProfit, setNetProfit] = useState(2500000);
  const [isConfidential, setIsConfidential] = useState(true);
  const [confidentialLabel, setConfidentialLabel] = useState('High-Growth F&B Kitchen Network');
  const [reasonForSale, setReasonForSale] = useState('Owners relocating abroad.');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [bRes, enqRes] = await Promise.all([
        api.getBusinessSales({ limit: 20 }),
        api.getReceivedEnquiries(),
      ]);
      if (bRes?.success) setBusinesses(bRes.data);
      if (enqRes?.success) setEnquiries(enqRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await api.createBusinessSale({
        title,
        industry,
        location: { city, state: 'Karnataka' },
        askingPrice: Number(askingPrice),
        annualRevenue: Number(annualRevenue),
        netProfit: Number(netProfit),
        isConfidential,
        confidentialLabel,
        reasonForSale,
        description: description || `${title} operational business sale.`,
      });

      if (res?.success) {
        setIsModalOpen(false);
        setTitle('');
        setDescription('');
        loadData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Business Seller Portal"
      subtitle="Manage your business-for-sale listings, confidentiality disclosures, and qualified buyer enquiries."
      currentRole="business_seller"
      actionButton={
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-gold-gradient text-brand-deep text-xs font-bold shadow-gold flex items-center gap-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>List Business for Sale</span>
        </button>
      }
    >
      <div className="space-y-8">
        {/* KPI Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl glass-panel border border-slate-800">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
              Active Listings
            </span>
            <div className="text-3xl font-extrabold text-white font-heading">
              {businesses.length}
            </div>
            <p className="text-xs text-slate-400 mt-2">M&A and SME Acquisitions</p>
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-slate-800">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
              Buyer Enquiries
            </span>
            <div className="text-3xl font-extrabold text-gold-gradient font-heading">
              {enquiries.length}
            </div>
            <p className="text-xs text-slate-400 mt-2">Interested verified buyers</p>
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-slate-800">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
              Confidentiality Protocol
            </span>
            <div className="text-3xl font-extrabold text-emerald-400 font-heading">
              Active
            </div>
            <p className="text-xs text-slate-400 mt-2">Identity protected under NDA</p>
          </div>
        </div>

        {/* Listings Section */}
        <div id="listings" className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-white font-heading">My Business Listings for Sale</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {businesses.map((b) => (
              <div key={b._id} className="p-5 rounded-2xl bg-brand-surface/60 border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-2">
                    <span className="font-bold text-brand-gold uppercase">{b.industry}</span>
                    {b.isConfidential && (
                      <span className="flex items-center gap-1 text-slate-300 font-semibold">
                        <Lock className="w-3 h-3 text-brand-gold" />
                        <span>Confidential</span>
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-white line-clamp-2 font-heading">
                    {b.isConfidential ? b.confidentialLabel : b.title}
                  </h4>
                  <div className="mt-2 text-xs text-slate-300">
                    Asking: ₹{(b.askingPrice / 100000).toFixed(1)} Lakhs • Revenue: ₹{(b.annualRevenue / 100000).toFixed(0)}L
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">{b.location?.city}</span>
                  <Link href={`/business-for-sale/${b._id}`} className="text-brand-gold hover:underline font-semibold">
                    View Listing
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Business Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl rounded-3xl glass-panel p-6 sm:p-8 border border-brand-gold/30 bg-brand-deep max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-white font-heading mb-2">Create Business-for-Sale Listing</h3>
            <p className="text-xs text-slate-400 mb-6">Submitted listings are reviewed by administrators before being published.</p>

            <form onSubmit={handleCreateBusiness} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-slate-300 mb-1 font-medium">Internal Business Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Profitable Cloud Kitchen in Indiranagar"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Industry</label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold cursor-pointer [&>option]:bg-brand-deep"
                  >
                    <option value="Food & Beverage">Food & Beverage</option>
                    <option value="Technology & Services">Tech & Marketing</option>
                    <option value="Health & Fitness">Health & Fitness</option>
                    <option value="Retail & Supermarket">Retail</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Base City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Asking Price (₹) *</label>
                  <input
                    type="number"
                    required
                    value={askingPrice}
                    onChange={(e) => setAskingPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Annual Revenue (₹)</label>
                  <input
                    type="number"
                    value={annualRevenue}
                    onChange={(e) => setAnnualRevenue(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Annual Net Profit (₹)</label>
                  <input
                    type="number"
                    value={netProfit}
                    onChange={(e) => setNetProfit(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              {/* Confidentiality Toggle */}
              <div className="p-4 rounded-2xl bg-brand-surface border border-slate-700 space-y-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isConfidential}
                    onChange={(e) => setIsConfidential(e.target.checked)}
                    className="rounded accent-brand-gold"
                  />
                  <span className="font-bold text-white text-xs">Mask Business Identity (Confidential Listing)</span>
                </label>
                {isConfidential && (
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Public Display Label</label>
                    <input
                      type="text"
                      value={confidentialLabel}
                      onChange={(e) => setConfidentialLabel(e.target.value)}
                      placeholder="e.g. Established Cloud Kitchen Hub"
                      className="w-full px-3 py-2 rounded-xl bg-brand-deep border border-slate-700 text-white text-xs focus:outline-none focus:border-brand-gold"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">Reason for Sale</label>
                <input
                  type="text"
                  value={reasonForSale}
                  onChange={(e) => setReasonForSale(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">Overview of Operations & Assets</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold resize-none"
                  placeholder="Outline the customer base, operational licenses, and equipment included."
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? <span>Submitting...</span> : <span>Submit for Review</span>}
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

