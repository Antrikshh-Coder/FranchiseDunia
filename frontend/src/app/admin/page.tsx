'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Globe,
  History,
  Loader2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { Navbar } from '@/components/navigation/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/context/AuthContext';
import { ApiClientError, apiFetch } from '@/lib/api';

interface OverviewMetrics {
  pendingVerifications: number;
  publishedOpportunities: number;
  registeredUsers: number;
}

interface AdminVerificationItem {
  _id: string;
  targetType: 'organization' | 'opportunity';
  targetId: string;
  legalEntityName: string;
  registrationNumber: string;
  jurisdictionCountry: string;
  officialWebsite: string;
  supportingNotes?: string | null;
  status: 'pending' | 'verified' | 'rejected' | 'resubmission_required' | 'revoked';
  reviewNotes?: string | null;
  rejectionReason?: string | null;
  createdAt: string;
  submittedByUserId?: {
    _id: string;
    fullName: string;
    email: string;
  } | null;
}

interface JurisdictionItem {
  _id: string;
  countryCode: string;
  countryName: string;
  isPublishingEnabled: boolean;
  legalApprovalRef?: string | null;
  approvedByLegalCounsel?: string | null;
  requiredDisclaimers: string;
}

interface AuditLogItem {
  _id: string;
  action: string;
  targetType: string;
  targetId: string;
  reason?: string | null;
  createdAt: string;
  adminUserId?: {
    _id: string;
    fullName: string;
    email: string;
  } | null;
}

const STATUS_BADGE: Record<string, string> = {
  verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  resubmission_required: 'bg-orange-50 text-orange-700 border-orange-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  revoked: 'bg-rose-50 text-rose-700 border-rose-200',
};

export default function AdminPage() {
  const { user, token, loading: authLoading } = useAuth();
  const [overview, setOverview] = useState<OverviewMetrics | null>(null);
  const [verifications, setVerifications] = useState<AdminVerificationItem[]>([]);
  const [jurisdictions, setJurisdictions] = useState<JurisdictionItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});

  const isAdmin = Boolean(user?.roles.includes('admin'));

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const verifPath =
        statusFilter === 'all' ? '/admin/verifications' : `/admin/verifications?status=${statusFilter}`;
      const [overviewRes, verifRes, jurisRes, auditRes] = await Promise.all([
        apiFetch<OverviewMetrics>('/admin/overview', { token }),
        apiFetch<{ items: AdminVerificationItem[] }>(verifPath, { token }),
        apiFetch<{ jurisdictions: JurisdictionItem[] }>('/admin/investment-jurisdictions', { token }),
        apiFetch<{ items: AuditLogItem[] }>('/admin/audit-logs', { token }),
      ]);

      setOverview(overviewRes.data);
      setVerifications(verifRes.data.items);
      setJurisdictions(jurisRes.data.jurisdictions);
      setAuditLogs(auditRes.data.items);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError ? err.message : 'Unable to load admin governance records.',
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin, statusFilter, token]);

  useEffect(() => {
    if (isAdmin) {
      void loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  const submitDecision = async (
    id: string,
    decision: 'verified' | 'rejected' | 'resubmission_required' | 'revoked',
  ) => {
    const customNote = (noteInputs[id] || '').trim();
    if ((decision === 'rejected' || decision === 'resubmission_required') && !customNote) {
      setErrorMsg('Please enter a reason/note before rejecting or requesting resubmission.');
      return;
    }

    setBusyId(id);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await apiFetch(`/admin/verifications/${id}/decision`, {
        method: 'POST',
        token,
        body: JSON.stringify({
          decision,
          reviewNotes:
            decision === 'verified'
              ? customNote || 'Legal entity registration verified by compliance review.'
              : undefined,
          rejectionReason:
            decision !== 'verified'
              ? customNote || 'Verification revoked or rejected by governance review.'
              : undefined,
        }),
      });

      setSuccessMsg(`Verification marked as ${decision.replace(/_/g, ' ')} and logged in audit trail.`);
      await loadAdminData();
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError ? err.message : 'Failed to apply verification decision.',
      );
    } finally {
      setBusyId(null);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center pt-24">
          <Loader2 className="w-6 h-6 animate-spin text-[#1c59df]" />
        </main>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#f4f7fb] flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center px-4 pt-28 pb-16">
          <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-lg">
            <ShieldAlert className="w-10 h-10 text-amber-500 mx-auto mb-3" />
            <h1 className="text-xl font-bold text-[#0f2650]">Administrator Access Required</h1>
            <p className="mt-2 text-sm text-slate-600">
              {user
                ? 'Your current session does not hold the admin governance role. Sign in with the demo Admin Moderator credential on the Login page to inspect moderation workflows.'
                : 'Sign in with an administrator account to access verification queues, jurisdiction controls, and immutable audit logs.'}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/login"
                className="px-5 py-2.5 rounded-full bg-[#0f2650] text-white text-sm font-semibold"
              >
                Go to Login
              </Link>
              <Link
                href="/"
                className="px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 text-sm font-semibold"
              >
                Home
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7fb] flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Admin Hero Banner */}
          <div className="rounded-3xl bg-gradient-to-br from-[#071532] via-[#0d275a] to-[#133b84] text-white p-6 sm:p-8 shadow-xl">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-amber-200 mb-3">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Compliance & Moderation Governance Console
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Trust, Verification & Jurisdiction Control Center
                </h1>
                <p className="mt-1.5 text-sm text-sky-100/80 max-w-2xl">
                  Every approval, rejection, and revocation updates MongoDB verification state and writes an immutable record to AdminActivityLog.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href="/dashboard"
                  className="px-4 py-2.5 rounded-full bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/20"
                >
                  Member Dashboard
                </Link>
              </div>
            </div>

            {overview && (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
                  <div className="text-xs uppercase tracking-wider text-sky-200 font-semibold">
                    Pending Verifications
                  </div>
                  <div className="mt-1 text-3xl font-bold">{overview.pendingVerifications}</div>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
                  <div className="text-xs uppercase tracking-wider text-sky-200 font-semibold">
                    Published Opportunities
                  </div>
                  <div className="mt-1 text-3xl font-bold">{overview.publishedOpportunities}</div>
                </div>
                <div className="rounded-2xl bg-white/10 border border-white/15 p-4">
                  <div className="text-xs uppercase tracking-wider text-sky-200 font-semibold">
                    Registered Accounts
                  </div>
                  <div className="mt-1 text-3xl font-bold">{overview.registeredUsers}</div>
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
          {successMsg && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Verification Queue */}
          <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-[#0f2650] flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-[#1c59df]" />
                  Verification Review Queue
                </h2>
                <p className="text-sm text-slate-500">
                  Review legal entity filings before granting the Verified Business badge.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {['all', 'pending', 'verified', 'rejected', 'revoked'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize border transition ${
                      statusFilter === st
                        ? 'bg-[#0f2650] text-white border-[#0f2650]'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="py-10 flex items-center justify-center text-sm text-slate-500 gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#1c59df]" />
                Loading verification queue...
              </div>
            ) : verifications.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
                No verification submissions match this filter.
              </div>
            ) : (
              <div className="space-y-4">
                {verifications.map((item) => (
                  <div key={item._id} className="rounded-2xl border border-slate-200 p-5 space-y-4">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-lg font-bold text-[#0f2650]">{item.legalEntityName}</span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${
                              STATUS_BADGE[item.status] || 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {item.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          Reg #{item.registrationNumber} · {item.jurisdictionCountry} · Target:{' '}
                          <span className="font-medium text-slate-700">{item.targetType}</span>
                        </div>
                        {item.submittedByUserId && (
                          <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                            <Users className="w-3.5 h-3.5" />
                            Submitted by {item.submittedByUserId.fullName} ({item.submittedByUserId.email})
                          </div>
                        )}
                      </div>

                      <a
                        href={item.officialWebsite}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-[#1c59df] hover:underline break-all"
                      >
                        {item.officialWebsite} ↗
                      </a>
                    </div>

                    {item.supportingNotes && (
                      <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 text-xs text-slate-700">
                        <strong className="text-slate-900">Applicant notes:</strong> {item.supportingNotes}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 pt-2 border-t border-slate-100">
                      <input
                        type="text"
                        value={noteInputs[item._id] || ''}
                        onChange={(e) =>
                          setNoteInputs((prev) => ({ ...prev, [item._id]: e.target.value }))
                        }
                        placeholder="Add review notes or mandatory rejection reason..."
                        className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-xs"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={busyId === item._id}
                          onClick={() => void submitDecision(item._id, 'verified')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busyId === item._id}
                          onClick={() => void submitDecision(item._id, 'rejected')}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 disabled:opacity-50"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </button>
                        {item.status === 'verified' && (
                          <button
                            type="button"
                            disabled={busyId === item._id}
                            onClick={() => void submitDecision(item._id, 'revoked')}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-rose-300 text-rose-700 text-xs font-semibold hover:bg-rose-50 disabled:opacity-50"
                          >
                            Revoke
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Investment Jurisdictions & Audit Logs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#0f2650] flex items-center gap-2 mb-1">
                <Globe className="w-5 h-5 text-[#1c59df]" />
                Investment Jurisdiction Allowlist
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Securities/investment publishing stays disabled by default until dual-control legal approval is recorded.
              </p>

              <div className="space-y-2.5">
                {jurisdictions.map((j) => (
                  <div
                    key={j._id}
                    className="rounded-2xl border border-slate-200 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="font-semibold text-sm text-[#0f2650]">
                        {j.countryName} ({j.countryCode})
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{j.requiredDisclaimers}</div>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border shrink-0 ${
                        j.isPublishingEnabled
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      <Lock className="w-3 h-3" />
                      {j.isPublishingEnabled ? 'Enabled' : 'Disabled (Default)'}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#0f2650] flex items-center gap-2 mb-1">
                <History className="w-5 h-5 text-[#1c59df]" />
                Immutable Admin Audit Trail
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Latest 50 governance actions executed against entities and verifications.
              </p>

              {auditLogs.length === 0 ? (
                <p className="text-sm text-slate-500">No admin actions recorded yet.</p>
              ) : (
                <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                  {auditLogs.map((log) => (
                    <div key={log._id} className="rounded-2xl border border-slate-200 p-3.5 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-[#0f2650]">{log.action}</span>
                        <span className="text-slate-400">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-slate-600">
                        Target: <span className="font-medium">{log.targetType}</span> · Admin:{' '}
                        {log.adminUserId?.fullName || 'System Admin'}
                      </div>
                      {log.reason && <div className="text-slate-500">Note: {log.reason}</div>}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
