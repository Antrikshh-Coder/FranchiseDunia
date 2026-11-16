'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../../components/dashboard/DashboardLayout';
import { api } from '../../../services/api';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Users,
  Building2,
  Store,
  Calendar,
  MessageSquare,
  Clock,
  Search,
  Filter,
  FileText,
  UserX,
  UserCheck,
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>({
    totalUsers: 6,
    totalBrands: 6,
    activeOpportunities: 10,
    totalEnquiries: 3,
    publishedEvents: 3,
    pendingApprovals: 2,
  });

  const [pendingListings, setPendingListings] = useState<any>({
    franchises: [],
    businesses: [],
    partnerships: [],
    events: [],
  });

  const [users, setUsers] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Active sub-tab in admin desk
  const [activeTab, setActiveTab] = useState<'pending' | 'brands' | 'users' | 'logs'>('pending');
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, pendingRes, usersRes, brandsRes, logsRes] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminPending(),
        api.getAdminUsers(),
        api.getBrands({ limit: 50 }),
        api.getAuditLogs(),
      ]);

      if (statsRes?.success) setStats(statsRes.data);
      if (pendingRes?.success) setPendingListings(pendingRes.data);
      if (usersRes?.success) setUsers(usersRes.data);
      if (brandsRes?.success) setBrands(brandsRes.data);
      if (logsRes?.success) setAuditLogs(logsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleListingAction = async (type: string, id: string, action: string) => {
    try {
      const res = await api.updateAdminApproval(type, id, action);
      if (res?.success) {
        setActionMessage(`Listing marked as ${action === 'approve' ? 'Published' : action}`);
        setTimeout(() => setActionMessage(null), 3000);
        loadAdminData();
      }
    } catch (err: any) {
      alert(err.message || 'Action failed');
    }
  };

  const handleBrandVerify = async (id: string, status: string) => {
    try {
      const res = await api.verifyBrand(id, status, 'Admin verified MCA and Trademark documentation.');
      if (res?.success) {
        setActionMessage(`Brand status updated to ${status}`);
        setTimeout(() => setActionMessage(null), 3000);
        loadAdminData();
      }
    } catch (err: any) {
      alert(err.message || 'Action failed');
    }
  };

  const handleToggleUserStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      const res = await api.toggleUserStatus(id, nextStatus);
      if (res?.success) {
        setActionMessage(`User account ${nextStatus}`);
        setTimeout(() => setActionMessage(null), 3000);
        loadAdminData();
      }
    } catch (err: any) {
      alert(err.message || 'Action failed');
    }
  };

  return (
    <DashboardLayout
      title="Admin Governance & Operations"
      subtitle="Moderation queue, user roles, corporate brand verification, and audit logs."
      currentRole="admin"
    >
      <div className="space-y-8">
        {actionMessage && (
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}

        {/* Global Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          <div className="p-4 rounded-2xl glass-panel text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold">Users</span>
            <div className="text-2xl font-extrabold text-white mt-1 font-heading">{stats.totalUsers}</div>
          </div>
          <div className="p-4 rounded-2xl glass-panel text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold">Brands</span>
            <div className="text-2xl font-extrabold text-white mt-1 font-heading">{stats.totalBrands}</div>
          </div>
          <div className="p-4 rounded-2xl glass-panel text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold">Opportunities</span>
            <div className="text-2xl font-extrabold text-white mt-1 font-heading">{stats.activeOpportunities}</div>
          </div>
          <div className="p-4 rounded-2xl glass-panel text-center border-amber-500/30 bg-amber-500/5">
            <span className="text-[10px] text-amber-400 uppercase font-bold">Pending Review</span>
            <div className="text-2xl font-extrabold text-amber-400 mt-1 font-heading">{stats.pendingApprovals}</div>
          </div>
          <div className="p-4 rounded-2xl glass-panel text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold">Total Leads</span>
            <div className="text-2xl font-extrabold text-white mt-1 font-heading">{stats.totalEnquiries}</div>
          </div>
          <div className="p-4 rounded-2xl glass-panel text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold">Events</span>
            <div className="text-2xl font-extrabold text-white mt-1 font-heading">{stats.publishedEvents}</div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800 no-scrollbar">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'pending'
                ? 'bg-gold-gradient text-brand-deep shadow-gold'
                : 'glass-panel text-slate-300 hover:text-white'
            }`}
          >
            Moderation Queue ({stats.pendingApprovals})
          </button>
          <button
            onClick={() => setActiveTab('brands')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'brands'
                ? 'bg-gold-gradient text-brand-deep shadow-gold'
                : 'glass-panel text-slate-300 hover:text-white'
            }`}
          >
            Brand Verification ({brands.length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'users'
                ? 'bg-gold-gradient text-brand-deep shadow-gold'
                : 'glass-panel text-slate-300 hover:text-white'
            }`}
          >
            User Accounts ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              activeTab === 'logs'
                ? 'bg-gold-gradient text-brand-deep shadow-gold'
                : 'glass-panel text-slate-300 hover:text-white'
            }`}
          >
            Audit Logs ({auditLogs.length})
          </button>
        </div>

        {/* TAB 1: Moderation Queue */}
        {activeTab === 'pending' && (
          <div className="space-y-6">
            <div className="p-6 rounded-3xl glass-panel border border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-white font-heading">
                Pending Franchise & Business Opportunities
              </h3>

              {pendingListings.franchises?.length === 0 &&
              pendingListings.businesses?.length === 0 &&
              pendingListings.partnerships?.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                  All submitted listings have been reviewed. Queue is currently clear.
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Franchises Pending */}
                  {pendingListings.franchises?.map((f: any) => (
                    <div
                      key={f._id}
                      className="p-4 rounded-2xl bg-brand-surface border border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-brand-gold uppercase tracking-wider block">
                          Franchise • {f.businessModel} • {f.industry}
                        </span>
                        <h4 className="text-sm font-bold text-white font-heading mt-0.5">{f.title}</h4>
                        <span className="text-xs text-slate-400">
                          Capex: ₹{(f.investmentRange?.min / 100000).toFixed(0)}L – ₹{(f.investmentRange?.max / 100000).toFixed(0)}L
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleListingAction('franchise', f._id, 'approve')}
                          className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-xs font-bold transition-all"
                        >
                          Approve & Publish
                        </button>
                        <button
                          onClick={() => handleListingAction('franchise', f._id, 'reject')}
                          className="px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold transition-all"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Businesses Pending */}
                  {pendingListings.businesses?.map((b: any) => (
                    <div
                      key={b._id}
                      className="p-4 rounded-2xl bg-brand-surface border border-slate-700/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div>
                        <span className="text-[10px] font-bold text-brand-gold uppercase tracking-wider block">
                          Business for Sale • {b.industry}
                        </span>
                        <h4 className="text-sm font-bold text-white font-heading mt-0.5">{b.title}</h4>
                        <span className="text-xs text-slate-400">Asking Price: ₹{(b.askingPrice / 100000).toFixed(1)}L</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleListingAction('business', b._id, 'approve')}
                          className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-xs font-bold transition-all"
                        >
                          Approve & Publish
                        </button>
                        <button
                          onClick={() => handleListingAction('business', b._id, 'reject')}
                          className="px-3 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-bold transition-all"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Brand Verification Desk */}
        {activeTab === 'brands' && (
          <div className="p-6 rounded-3xl glass-panel border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white font-heading">
              Corporate Brand Verification Registry
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                    <th className="pb-3">Brand Name</th>
                    <th className="pb-3">Registered Entity</th>
                    <th className="pb-3">CIN / GST</th>
                    <th className="pb-3">Outlets</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {brands.map((b) => (
                    <tr key={b._id} className="hover:bg-white/5">
                      <td className="py-3 font-bold text-white">{b.name}</td>
                      <td className="py-3 text-slate-300">{b.registeredCompanyName}</td>
                      <td className="py-3 text-brand-gold font-mono">{b.cinOrGst || 'Registered'}</td>
                      <td className="py-3 text-slate-300">{b.totalOutlets}+</td>
                      <td className="py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            b.verificationStatus === 'verified'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : 'bg-amber-500/10 text-amber-400'
                          }`}
                        >
                          {b.verificationStatus}
                        </span>
                      </td>
                      <td className="py-3">
                        {b.verificationStatus !== 'verified' ? (
                          <button
                            onClick={() => handleBrandVerify(b._id, 'verified')}
                            className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 text-[11px] font-bold"
                          >
                            Mark Verified
                          </button>
                        ) : (
                          <button
                            onClick={() => handleBrandVerify(b._id, 'unverified')}
                            className="px-3 py-1 rounded-lg bg-red-500/10 text-red-400 text-[11px] font-bold"
                          >
                            Revoke
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: User Accounts */}
        {activeTab === 'users' && (
          <div className="p-6 rounded-3xl glass-panel border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white font-heading">
              Registered Platform Accounts
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                    <th className="pb-3">Name</th>
                    <th className="pb-3">Email</th>
                    <th className="pb-3">Roles</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-white/5">
                      <td className="py-3 font-bold text-white">{u.name}</td>
                      <td className="py-3 text-slate-300">{u.email}</td>
                      <td className="py-3">
                        <div className="flex gap-1 flex-wrap">
                          {u.roles?.map((r: string) => (
                            <span key={r} className="px-1.5 py-0.5 rounded bg-brand-surface text-[10px] text-brand-gold font-bold">
                              {r}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          u.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                        }`}>
                          {u.status || 'active'}
                        </span>
                      </td>
                      <td className="py-3">
                        <button
                          onClick={() => handleToggleUserStatus(u._id, u.status || 'active')}
                          className={`px-3 py-1 rounded-lg text-[11px] font-bold ${
                            u.status === 'suspended'
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'
                          }`}
                        >
                          {u.status === 'suspended' ? 'Activate' : 'Suspend'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: Audit Logs */}
        {activeTab === 'logs' && (
          <div className="p-6 rounded-3xl glass-panel border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white font-heading">
              Administrative Audit Trail
            </h3>

            <div className="space-y-2">
              {auditLogs.map((log) => (
                <div key={log._id} className="p-3 rounded-xl bg-brand-surface/60 border border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-brand-gold">{log.action}</span>
                    <span className="text-slate-400 ml-2">by {log.adminName}</span>
                    <span className="text-slate-500 text-[11px] block mt-0.5">
                      Target: {log.targetType} ({log.targetId})
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

