'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/dashboard/DashboardLayout';
import { api } from '../../../services/api';
import { Users2, PlusCircle, MessageSquare, Handshake, CheckCircle2, X } from 'lucide-react';
import Link from 'next/link';

export default function EntrepreneurDashboard() {
  const [partnerships, setPartnerships] = useState<any[]>([]);
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [partnershipType, setPartnershipType] = useState('Joint Venture');
  const [industry, setIndustry] = useState('Healthcare & Biotech');
  const [city, setCity] = useState('Hyderabad');
  const [capital, setCapital] = useState(2500000);
  const [contribution, setContribution] = useState('');
  const [offering, setOffering] = useState('');
  const [objectives, setObjectives] = useState('');
  const [targetProfile, setTargetProfile] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, enqRes] = await Promise.all([
        api.getPartnerships({ limit: 20 }),
        api.getReceivedEnquiries(),
      ]);
      if (pRes?.success) setPartnerships(pRes.data);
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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await api.createPartnership({
        title,
        partnershipType,
        industry,
        location: { city, state: 'Telangana' },
        capitalRequired: Number(capital),
        requiredContribution: contribution || 'Established local distribution network.',
        offeringDescription: offering || 'Equity or revenue share joint venture.',
        objectives: objectives || 'Scale commercial operations in new tier-2 cities.',
        targetPartnerProfile: targetProfile || 'Regional medical distributors or corporate leaders.',
      });
      if (res?.success) {
        setIsModalOpen(false);
        setTitle('');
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
      title="Entrepreneur & JV Hub"
      subtitle="Manage your strategic joint ventures, equity partnerships, and distribution alliances."
      currentRole="entrepreneur"
      actionButton={
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-gold-gradient text-brand-deep text-xs font-bold shadow-gold flex items-center gap-1.5"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New JV Proposal</span>
        </button>
      }
    >
      <div className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl glass-panel border border-slate-800">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
              Active Proposals
            </span>
            <div className="text-3xl font-extrabold text-white font-heading">
              {partnerships.length}
            </div>
            <p className="text-xs text-slate-400 mt-2">Joint ventures & strategic alliances</p>
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-slate-800">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
              Received Responses
            </span>
            <div className="text-3xl font-extrabold text-gold-gradient font-heading">
              {enquiries.length}
            </div>
            <p className="text-xs text-slate-400 mt-2">Prospective partners</p>
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-slate-800">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
              Status
            </span>
            <div className="text-3xl font-extrabold text-emerald-400 font-heading">
              Active
            </div>
            <p className="text-xs text-slate-400 mt-2">Co-founder & capital matching open</p>
          </div>
        </div>

        {/* Proposals List */}
        <div id="proposals" className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-4">
          <h2 className="text-lg font-bold text-white font-heading">My Joint Venture Proposals</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {partnerships.map((p) => (
              <div key={p._id} className="p-5 rounded-2xl bg-brand-surface/60 border border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-bold text-brand-gold uppercase">{p.partnershipType}</span>
                  <h4 className="text-sm font-bold text-white line-clamp-2 mt-1 font-heading">{p.title}</h4>
                  <div className="mt-2 text-xs text-slate-300">
                    Capital: ₹{(p.capitalRequired / 100000).toFixed(1)}L • {p.industry}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400">{p.location?.city}</span>
                  <Link href={`/partnerships/${p._id}`} className="text-brand-gold hover:underline font-semibold">
                    View
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-2xl rounded-3xl glass-panel p-6 sm:p-8 border border-brand-gold/30 bg-brand-deep max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-white font-heading mb-2">Create Joint Venture Proposal</h3>
            <p className="text-xs text-slate-400 mb-6">Describe your strategic partnership requirements for administrative review.</p>

            <form onSubmit={handleCreate} className="space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block text-slate-300 mb-1 font-medium">Proposal Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. AI Healthtech Diagnostics seeking Regional Distribution Partner"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Partnership Type</label>
                  <select
                    value={partnershipType}
                    onChange={(e) => setPartnershipType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold cursor-pointer [&>option]:bg-brand-deep"
                  >
                    <option value="Joint Venture">Joint Venture</option>
                    <option value="Distribution Partner">Distribution Partner</option>
                    <option value="Strategic Partnership">Strategic Partnership</option>
                    <option value="Equity Partner">Equity Partner</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Industry</label>
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Capital Contribution Expected (₹)</label>
                  <input
                    type="number"
                    value={capital}
                    onChange={(e) => setCapital(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 mb-1 font-medium">Target Base City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">Required Partner Contribution *</label>
                <input
                  type="text"
                  required
                  value={contribution}
                  onChange={(e) => setContribution(e.target.value)}
                  placeholder="e.g. Established distribution channels in private pathology chains"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>

              <div>
                <label className="block text-slate-300 mb-1 font-medium">Strategic Offering & Commercial Model</label>
                <textarea
                  rows={2}
                  value={offering}
                  onChange={(e) => setOffering(e.target.value)}
                  placeholder="e.g. 30% territory revenue share or equity percentage"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-white focus:outline-none focus:border-brand-gold resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-gold-gradient text-brand-deep font-bold text-sm shadow-gold hover:shadow-gold-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? <span>Publishing...</span> : <span>Submit JV Proposal for Review</span>}
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

