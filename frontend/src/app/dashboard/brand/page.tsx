'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/dashboard/DashboardLayout';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../services/api';
import {
  Building2,
  PlusCircle,
  MessageSquare,
  TrendingUp,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Eye,
  Trash2,
  X,
  Send,
} from 'lucide-react';
import Link from 'next/link';

export default function BrandDashboard() {
  const { user } = useAuth();
  const [franchises, setFranchises] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New listing modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newIndustry, setNewIndustry] = useState('Food & Beverage');
  const [minInvest, setMinInvest] = useState(1500000);
  const [maxInvest, setMaxInvest] = useState(3000000);
  const [franchiseFee, setFranchiseFee] = useState(400000);
  const [royalty, setRoyalty] = useState(6);
  const [model, setModel] = useState<'FOFO' | 'FOCO' | 'FICO'>('FOFO');
  const [locations, setLocations] = useState('Pune, Mumbai, Bengaluru');
  const [desc, setDesc] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Enquiry status updating
  const [updatingEnqId, setUpdatingEnqId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [fRes, enqRes] = await Promise.all([
        api.getFranchises({ limit: 20 }),
        api.getReceivedEnquiries(),
      ]);
      if (fRes?.success) setFranchises(fRes.data);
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

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await api.createFranchise({
        title: newTitle,
        industry: newIndustry,
        investmentRange: { min: Number(minInvest), max: Number(maxInvest), currency: 'INR' },
        franchiseFee: Number(franchiseFee),
        royaltyPercentage: Number(royalty),
        businessModel: model,
        availableLocations: locations.split(',').map((s) => s.trim()),
        description: desc || `${newTitle} franchise expansion opportunity.`,
        spaceRequired: { minSqft: 200, maxSqft: 600 },
        supportProvided: ['Staff Training', 'Central Supply Chain', 'Brand Marketing'],
      });

      if (res?.success) {
        setIsModalOpen(false);
        setNewTitle('');
        setDesc('');
        loadData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateStatus = async (enquiryId: string, newStatus: string) => {
    setUpdatingEnqId(enquiryId);
    try {
      await api.updateEnquiryStatus(enquiryId, newStatus, `Brand updated status to ${newStatus}`);
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setUpdatingEnqId(null);
    }
  };

  return (
    <DashboardLayout
      title="Franchise Brand Desk"
      subtitle="Manage your franchise offerings, submission review status, and respond to incoming investor leads."
      currentRole="franchise_brand"
      actionButton={
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-gold-gradient text-brand-deep text-xs font-bold shadow-gold flex items-center gap-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add New Franchise Format</span>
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
              {franchises.length}
            </div>
            <p className="text-xs text-slate-400 mt-2">Published across FranchiseDunia</p>
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-slate-800">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
              Received Enquiries
            </span>
            <div className="text-3xl font-extrabold text-gold-gradient font-heading">
              {enquiries.length}
            </div>
            <p className="text-xs text-slate-400 mt-2">Qualified prospective investors</p>
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-slate-800">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
              Brand Compliance
            </span>
            <div className="text-3xl font-extrabold text-emerald-400 font-heading">
              Verified
            </div>
            <p className="text-xs text-slate-400 mt-2">Corporate CIN & TM Verified</p>
          </div>
        </div>

        {/* Received Inquiries Management */}
        <div id="enquiries" className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-brand-gold" />
              <h2 className="text-lg font-bold text-white font-heading">
                Investor Leads & Inquiries
              </h2>
            </div>
            <span className="text-xs text-slate-400">{enquiries.length} Total Received</span>
          </div>

          {enquiries.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                    <th className="pb-3 font-semibold">Investor Name</th>
                    <th className="pb-3 font-semibold">Listing</th>
                    <th className="pb-3 font-semibold">Contact & Phone</th>
                    <th className="pb-3 font-semibold">Budget</th>
                    <th className="pb-3 font-semibold">Location</th>
                    <th className="pb-3 font-semibold">Action Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {enquiries.map((enq) => (
                    <tr key={enq._id} className="hover:bg-white/5 transition-colors">
                      <td className="py-3 font-bold text-white">{enq.senderName}</td>
                      <td className="py-3 text-slate-300 max-w-[200px] truncate">{enq.listingTitle}</td>
                      <td className="py-3 text-slate-300">
                        <div>{enq.senderEmail}</div>
                        <div className="text-[10px] text-brand-gold">{enq.senderPhone}</div>
                      </td>
                      <td className="py-3 text-slate-300">₹{(enq.budget / 100000).toFixed(1)}L</td>
                      <td className="py-3 text-slate-400">{enq.preferredLocation || 'Any'}</td>
                      <td className="py-3">
                        <select
                          value={enq.status}
                          disabled={updatingEnqId === enq._id}
                          onChange={(e) => handleUpdateStatus(enq._id, e.target.value)}
                          className="px-2.5 py-1 rounded-lg bg-brand-surface border border-slate-700 text-brand-gold font-semibold text-xs cursor-pointer [&>option]:bg-brand-deep [&>option]:text-white"
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="In Discussion">In Discussion</option>
                          <option value="Converted">Converted</option>
                          <option value="Closed">Closed</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-10 text-center text-xs text-slate-400">
              No inquiries received yet. Keep your listings published to attract investors.
            </div>
          )}
        </div>

        {/* My Franchise Listings */}
        <div id="listings" className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-brand-gold" />
              <h2 className="text-lg font-bold text-white font-heading">
                My Franchise Opportunity Listings
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {franchises.map((item) => (
              <div key={item._id} className="p-5 rounded-2xl bg-brand-surface/60 border border-slate-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] mb-2">
                    <span className="font-bold text-brand-gold uppercase">{item.businessModel}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase">
                      {item.status}
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-white line-clamp-2 font-heading">{item.title}</h4>
                  <div className="mt-3 text-xs text-slate-300">
                    Capex: ₹{(item.investmentRange?.min / 100000).toFixed(0)}L – ₹{(item.investmentRange?.max / 100000).toFixed(0)}L
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">{item.enquiriesCount || 0} Inquiries</span>
                  <Link href={`/franchises/${item.slug || item._id}`} className="text-brand-gold hover:underline font-semibold">
                    Preview Public Page
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add New Listing Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl rounded-3xl glass-panel p-6 sm:p-8 border border-brand-gold/30 bg-brand-deep max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-white font-heading mb-2">
              Create Franchise Opportunity
            </h3>
            <p className="text-xs text-slate-400 mb-6">
              Listing will be submitted for administrative compliance review prior to public launch.
            </p>

            <form onSubmit={handleCreateListing} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-slate-300 mb-1 font-medium">Franchise Offering Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Chai Point High-Footfall Cafe & Kiosk Format"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Industry</label>
                  <select
                    value={newIndustry}
                    onChange={(e) => setNewIndustry(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold cursor-pointer [&>option]:bg-brand-deep"
                  >
                    <option value="Food & Beverage">Food & Beverage</option>
                    <option value="Retail & Eyewear">Retail</option>
                    <option value="Education & Childcare">Education</option>
                    <option value="Beauty & Wellness">Beauty & Wellness</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Business Model</label>
                  <select
                    value={model}
                    onChange={(e) => setModel(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold cursor-pointer [&>option]:bg-brand-deep"
                  >
                    <option value="FOFO">FOFO (Franchise Operated)</option>
                    <option value="FOCO">FOCO (Company Operated)</option>
                    <option value="FICO">FICO (Investor Operated)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Minimum Investment (₹)</label>
                  <input
                    type="number"
                    value={minInvest}
                    onChange={(e) => setMinInvest(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Maximum Investment (₹)</label>
                  <input
                    type="number"
                    value={maxInvest}
                    onChange={(e) => setMaxInvest(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-medium">One-Time Franchise Fee (₹)</label>
                  <input
                    type="number"
                    value={franchiseFee}
                    onChange={(e) => setFranchiseFee(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Royalty Percentage (%)</label>
                  <input
                    type="number"
                    value={royalty}
                    onChange={(e) => setRoyalty(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">Available Expansion Cities</label>
                <input
                  type="text"
                  value={locations}
                  onChange={(e) => setLocations(e.target.value)}
                  placeholder="e.g. Pune, Mumbai, Bengaluru"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">Listing Description</label>
                <textarea
                  rows={3}
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Outline the unit economics, target footfall locations, and franchise support."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? <span>Submitting for Review...</span> : <span>Submit for Admin Approval</span>}
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

