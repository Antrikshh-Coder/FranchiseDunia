'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/dashboard/DashboardLayout';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../services/api';
import {
  Briefcase,
  Bookmark,
  MessageSquare,
  TrendingUp,
  MapPin,
  Clock,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';

export default function InvestorDashboard() {
  const { user, updateProfile } = useAuth();
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [savedListings, setSavedListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Preference state
  const [budgetMin, setBudgetMin] = useState(user?.profile?.investorBudgetMin || 2000000);
  const [budgetMax, setBudgetMax] = useState(user?.profile?.investorBudgetMax || 10000000);
  const [city, setCity] = useState(user?.profile?.city || 'Pune');
  const [isSavingPref, setIsSavingPref] = useState(false);
  const [prefSaved, setPrefSaved] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [enqRes, savedRes] = await Promise.all([
          api.getMySentEnquiries(),
          api.getMySavedListings(),
        ]);
        if (enqRes?.success) setEnquiries(enqRes.data);
        if (savedRes?.success) setSavedListings(savedRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleSavePreferences = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingPref(true);
    const success = await updateProfile({
      profile: {
        investorBudgetMin: Number(budgetMin),
        investorBudgetMax: Number(budgetMax),
        city,
      },
    });
    setIsSavingPref(false);
    if (success) {
      setPrefSaved(true);
      setTimeout(() => setPrefSaved(false), 3000);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      New: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
      Contacted: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
      'In Discussion': 'bg-purple-500/10 text-purple-400 border-purple-500/30',
      Converted: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
      Closed: 'bg-slate-700 text-slate-400 border-slate-600',
    };
    return (
      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${styles[status] || styles.New}`}>
        {status}
      </span>
    );
  };

  return (
    <DashboardLayout
      title="Investor Portfolio Dashboard"
      subtitle="Track your saved opportunities, investment preferences, and ongoing brand inquiries."
      currentRole="investor"
      actionButton={
        <Link
          href="/opportunities"
          className="px-4 py-2 rounded-xl bg-gold-gradient text-brand-deep text-xs font-bold shadow-gold flex items-center gap-1.5"
        >
          <span>Find Opportunities</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      }
    >
      <div className="space-y-8">
        {/* Metric Cards Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl glass-panel border border-slate-800">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
              Active Enquiries
            </span>
            <div className="text-3xl font-extrabold text-white font-heading">
              {enquiries.length}
            </div>
            <p className="text-xs text-slate-400 mt-2">Connecting with brand owners</p>
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-slate-800">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
              Saved Opportunities
            </span>
            <div className="text-3xl font-extrabold text-brand-gold font-heading">
              {savedListings.length}
            </div>
            <p className="text-xs text-slate-400 mt-2">In your evaluation watchlist</p>
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-slate-800">
            <span className="text-xs text-slate-400 uppercase tracking-wider block font-semibold mb-1">
              Profile Readiness
            </span>
            <div className="text-3xl font-extrabold text-emerald-400 font-heading">
              85%
            </div>
            <p className="text-xs text-slate-400 mt-2">Verified Investor Identity</p>
          </div>
        </div>

        {/* Investment Preferences & Profile */}
        <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-brand-gold" />
              <h2 className="text-lg font-bold text-white font-heading">
                My Investment Criteria & Budget
              </h2>
            </div>
            {prefSaved && (
              <span className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Preferences Saved</span>
              </span>
            )}
          </div>

          <form onSubmit={handleSavePreferences} className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Minimum Budget (₹)</label>
              <input
                type="number"
                value={budgetMin}
                onChange={(e) => setBudgetMin(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-sm text-white focus:outline-none focus:border-brand-gold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Maximum Budget (₹)</label>
              <input
                type="number"
                value={budgetMax}
                onChange={(e) => setBudgetMax(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-sm text-white focus:outline-none focus:border-brand-gold"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Primary Target Location</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-slate-700 text-sm text-white focus:outline-none focus:border-brand-gold"
                />
                <button
                  type="submit"
                  disabled={isSavingPref}
                  className="px-4 py-2.5 rounded-xl bg-gold-gradient text-brand-deep font-bold text-xs shrink-0"
                >
                  Save
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* My Enquiries Table */}
        <div id="enquiries" className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-brand-gold" />
              <h2 className="text-lg font-bold text-white font-heading">
                Submitted Inquiries & Brand Responses
              </h2>
            </div>
            <span className="text-xs text-slate-400">{enquiries.length} Inquiries Logged</span>
          </div>

          {enquiries.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                    <th className="pb-3 font-semibold">Opportunity</th>
                    <th className="pb-3 font-semibold">Type</th>
                    <th className="pb-3 font-semibold">Date</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold">Latest Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {enquiries.map((enq) => {
                    const latestHistory = enq.statusHistory?.[enq.statusHistory.length - 1];
                    const dateStr = new Date(enq.createdAt).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                    });

                    return (
                      <tr key={enq._id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 font-bold text-white max-w-[240px] truncate">
                          {enq.listingTitle}
                        </td>
                        <td className="py-3 text-slate-400">
                          {enq.listingType === 'FranchiseListing'
                            ? 'Franchise'
                            : enq.listingType === 'BusinessListing'
                            ? 'Acquisition'
                            : 'Joint Venture'}
                        </td>
                        <td className="py-3 text-slate-400">{dateStr}</td>
                        <td className="py-3">{getStatusBadge(enq.status)}</td>
                        <td className="py-3 text-slate-300 max-w-[260px] truncate">
                          {latestHistory?.note || enq.message}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-10 text-center text-xs text-slate-400">
              You haven't submitted any inquiries yet. Browse opportunities and connect directly.
            </div>
          )}
        </div>

        {/* Saved Opportunities Section */}
        <div id="saved" className="p-6 sm:p-8 rounded-3xl glass-panel border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-brand-gold" />
              <h2 className="text-lg font-bold text-white font-heading">
                Watchlist & Saved Opportunities
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {savedListings.map((s) => (
              <div key={s._id} className="p-4 rounded-2xl bg-brand-surface/60 border border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-brand-gold uppercase font-bold tracking-wider">
                    {s.listingType}
                  </span>
                  <h4 className="text-sm font-bold text-white mt-1 line-clamp-1 font-heading">
                    {s.listing?.title || 'Saved Business Opportunity'}
                  </h4>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-xs text-slate-400">Saved</span>
                  <Link
                    href={`/franchises/${s.listing?.slug || s.listingId}`}
                    className="text-xs font-semibold text-brand-gold hover:underline flex items-center gap-1"
                  >
                    <span>View</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

