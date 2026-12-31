'use client';

import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Flag,
  Globe,
  History,
  Loader2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ModerationQueue } from '@/components/admin/ModerationQueue';
import { ReportsQueue } from '@/components/admin/ReportsQueue';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/navigation/Navbar';
import { FilterPills } from '@/components/ui/FilterPills';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { ApiClientError, apiFetch } from '@/lib/api';
import { isFeatureEnabled } from '@/lib/features';

type AdminTab = 'listings' | 'events' | 'reports' | 'verification' | 'audit';

interface OverviewMetrics {
  pendingVerifications: number;
  publishedOpportunities: number;
  registeredUsers: number;
  pendingOpportunities?: number;
  pendingEvents?: number;
  openReports?: number;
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

const VERIFICATION_STATUS_BADGE: Record<string, string> = {
  verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  resubmission_required: 'bg-orange-50 text-orange-800 border-orange-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  revoked: 'bg-rose-50 text-rose-700 border-rose-200',
};

const VERIFICATION_FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'verified', label: 'Verified' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'revoked', label: 'Revoked' },
];

const hasModerationQueues = isFeatureEnabled('moderationQueues');

export default function AdminPage() {
  const { user, token, loading: authLoading } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState<AdminTab>(
    hasModerationQueues ? 'listings' : 'verification'
  );
  const [overview, setOverview] = useState<OverviewMetrics | null>(null);
  const [verifications, setVerifications] = useState<AdminVerificationItem[]>([]);
  const [jurisdictions, setJurisdictions] = useState<JurisdictionItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [loadingVerif, setLoadingVerif] = useState(false);
  const [verifError, setVerifError] = useState<string | null>(null);
  const [jurisError, setJurisError] = useState<string | null>(null);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [noteInputs, setNoteInputs] = useState<Record<string, string>>({});

  const isAdmin = Boolean(user?.roles.includes('admin'));

  const refreshCountsAndAudit = useCallback(async () => {
    if (!isAdmin) return;
    const [overviewResult, auditResult] = await Promise.allSettled([
      apiFetch<OverviewMetrics>('/admin/overview', { token }),
      apiFetch<{ items: AuditLogItem[] }>('/admin/audit-logs', { token }),
    ]);

    if (overviewResult.status === 'fulfilled') {
      setOverview(overviewResult.value.data);
    }
    if (auditResult.status === 'fulfilled') {
      setAuditLogs(auditResult.value.data.items);
      setAuditError(null);
    } else {
      const err = auditResult.reason;
      setAuditError(err instanceof ApiClientError ? err.message : 'Unable to load audit logs.');
    }
  }, [isAdmin, token]);

  const loadVerificationAndJurisdictions = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingVerif(true);
    setVerifError(null);
    setJurisError(null);

    const verifPath =
      statusFilter === 'all'
        ? '/admin/verifications'
        : `/admin/verifications?status=${encodeURIComponent(statusFilter)}`;

    const [verifResult, jurisResult] = await Promise.allSettled([
      apiFetch<{ items: AdminVerificationItem[] }>(verifPath, { token }),
      apiFetch<{ jurisdictions: JurisdictionItem[] }>('/admin/investment-jurisdictions', { token }),
    ]);

    if (verifResult.status === 'fulfilled') {
      setVerifications(verifResult.value.data.items);
    } else {
      const err = verifResult.reason;
      setVerifError(
        err instanceof ApiClientError ? err.message : 'Unable to load verification queue.'
      );
    }

    if (jurisResult.status === 'fulfilled') {
      setJurisdictions(jurisResult.value.data.jurisdictions);
    } else {
      const err = jurisResult.reason;
      setJurisError(
        err instanceof ApiClientError ? err.message : 'Unable to load investment jurisdictions.'
      );
    }

    setLoadingVerif(false);
  }, [isAdmin, statusFilter, token]);

  useEffect(() => {
    if (isAdmin) {
      void refreshCountsAndAudit();
    }
  }, [isAdmin, refreshCountsAndAudit]);

  useEffect(() => {
    if (isAdmin) {
      void loadVerificationAndJurisdictions();
    }
  }, [isAdmin, loadVerificationAndJurisdictions]);

  const submitDecision = async (
    id: string,
    decision: 'verified' | 'rejected' | 'resubmission_required' | 'revoked'
  ) => {
    const customNote = (noteInputs[id] || '').trim();
    if ((decision === 'rejected' || decision === 'resubmission_required') && !customNote) {
      const msg = 'Enter a reason before rejecting or requesting resubmission.';
      setVerifError(msg);
      toast.error(msg);
      return;
    }

    setBusyId(id);
    setVerifError(null);

    try {
      await apiFetch(`/admin/verifications/${encodeURIComponent(id)}/decision`, {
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

      toast.success(
        `Verification marked as ${decision.replace(/_/g, ' ')} and logged in audit trail.`
      );
      await Promise.all([loadVerificationAndJurisdictions(), refreshCountsAndAudit()]);
    } catch (err) {
      const msg =
        err instanceof ApiClientError ? err.message : 'Failed to apply verification decision.';
      setVerifError(msg);
      toast.error(msg);
    } finally {
      setBusyId(null);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-[#f4f7fb]">
        <Navbar />
        <main className="flex flex-1 items-center justify-center pt-24">
          <Loader2 className="h-6 w-6 animate-spin text-[#1c59df]" aria-label="Loading" />
        </main>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="flex min-h-screen flex-col bg-[#f4f7fb]">
        <Navbar />
        <main className="flex flex-1 items-center justify-center px-4 pb-16 pt-28">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-lg">
            <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-amber-500" aria-hidden="true" />
            <h1 className="text-xl font-bold text-[#0f2650]">Administrator Access Required</h1>
            <p className="mt-2 text-sm text-slate-600">
              {user
                ? 'Your current session does not hold the admin role. Sign in with an administrator account to open this page.'
                : 'Sign in with an administrator account to access verification controls and audit logs.'}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/login?redirect=/admin"
                className="rounded-full bg-[#0f2650] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Go to Login
              </Link>
              <Link
                href="/"
                className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700"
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

  const tabs: Array<{
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }> = [
    ...(hasModerationQueues
      ? [
          {
            id: 'listings' as const,
            label: 'Listings',
            icon: Building2,
            count: overview?.pendingOpportunities,
          },
          { id: 'events' as const, label: 'Events', icon: Calendar, count: overview?.pendingEvents },
          { id: 'reports' as const, label: 'Reports', icon: Flag, count: overview?.openReports },
        ]
      : []),
    {
      id: 'verification',
      label: 'Verification',
      icon: ClipboardList,
      count: overview?.pendingVerifications,
    },
    { id: 'audit', label: 'Audit log', icon: History, count: auditLogs.length },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fb]">
      <Navbar />

      <main className="flex-1 pb-16 pt-24">
        <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
          {/* Admin Hero Banner */}
          <div className="rounded-3xl bg-gradient-to-br from-[#071532] via-[#0d275a] to-[#133b84] p-6 text-white shadow-xl sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-amber-200">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Compliance & Moderation Governance Console
                </div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Trust, Moderation & Jurisdiction Control Center
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm text-sky-100/85">
                  {hasModerationQueues
                    ? 'Review submitted listings, events, and legal entity verifications.'
                    : 'Review legal entity verifications and investment jurisdictions.'}{' '}
                  Every decision is logged in the audit trail.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex min-h-[40px] items-center rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20"
                >
                  Member Dashboard
                </Link>
              </div>
            </div>

            {overview && (
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-sky-200">
                    Pending Verifications
                  </div>
                  <div className="mt-1 text-3xl font-bold">{overview.pendingVerifications}</div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-sky-200">
                    Published Opportunities
                  </div>
                  <div className="mt-1 text-3xl font-bold">{overview.publishedOpportunities}</div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
                  <div className="text-xs font-semibold uppercase tracking-wider text-sky-200">
                    Registered Accounts
                  </div>
                  <div className="mt-1 text-3xl font-bold">{overview.registeredUsers}</div>
                </div>
              </div>
            )}
          </div>

          {/* Tab Strip */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Admin sections">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-500 ${
                    isActive
                      ? 'border-[#0f2650] bg-[#0f2650] text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {tab.label}
                  {typeof tab.count === 'number' && tab.count > 0 && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Listings Queue Tab */}
          {activeTab === 'listings' && (
            <ModerationQueue
              kind="listings"
              token={token}
              onDecisionComplete={refreshCountsAndAudit}
            />
          )}

          {/* Events Queue Tab */}
          {activeTab === 'events' && (
            <ModerationQueue
              kind="events"
              token={token}
              onDecisionComplete={refreshCountsAndAudit}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsQueue token={token} onChange={refreshCountsAndAudit} />
          )}

          {/* Verification & Jurisdictions Tab */}
          {activeTab === 'verification' && (
            <div className="space-y-6">
              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="flex items-center gap-2 text-xl font-bold text-[#0f2650]">
                      <ClipboardList className="h-5 w-5 text-[#1c59df]" aria-hidden="true" />
                      Verification Review Queue
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Review legal entity filings before granting the Verified Business badge.
                    </p>
                  </div>
                  <FilterPills
                    label="Filter verifications by status"
                    options={VERIFICATION_FILTER_OPTIONS}
                    value={statusFilter}
                    onChange={setStatusFilter}
                  />
                </div>

                {verifError && (
                  <div
                    role="alert"
                    className="mb-4 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                  >
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{verifError}</span>
                  </div>
                )}

                {loadingVerif ? (
                  <div className="flex items-center justify-center gap-2 py-10 text-sm text-slate-600">
                    <Loader2 className="h-4 w-4 animate-spin text-[#1c59df]" aria-hidden="true" />
                    Loading verification queue...
                  </div>
                ) : verifications.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
                    No verification submissions match this filter.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {verifications.map((item) => {
                      const noteInputId = `verif-note-${item._id}`;
                      return (
                        <div
                          key={item._id}
                          className="space-y-4 rounded-2xl border border-slate-200 p-5"
                        >
                          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-lg font-bold text-[#0f2650]">
                                  {item.legalEntityName}
                                </span>
                                <span
                                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                    VERIFICATION_STATUS_BADGE[item.status] ||
                                    'border-slate-200 bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {item.status.replace(/_/g, ' ')}
                                </span>
                              </div>
                              <div className="mt-1 text-xs text-slate-600">
                                Reg #{item.registrationNumber} · {item.jurisdictionCountry} · Target:{' '}
                                <span className="font-medium text-slate-800">{item.targetType}</span>
                              </div>
                              {item.submittedByUserId && (
                                <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                                  Submitted by {item.submittedByUserId.fullName} (
                                  {item.submittedByUserId.email})
                                </div>
                              )}
                            </div>

                            <a
                              href={item.officialWebsite}
                              target="_blank"
                              rel="noreferrer"
                              className="break-all text-xs font-semibold text-[#1c59df] hover:underline"
                            >
                              {item.officialWebsite} ↗
                            </a>
                          </div>

                          {item.supportingNotes && (
                            <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3 text-xs text-slate-700">
                              <strong className="text-slate-900">Applicant notes:</strong>{' '}
                              {item.supportingNotes}
                            </div>
                          )}

                          <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-end">
                            <div className="flex-1">
                              <label htmlFor={noteInputId} className="sr-only">
                                Review note or rejection reason for {item.legalEntityName}
                              </label>
                              <input
                                id={noteInputId}
                                type="text"
                                value={noteInputs[item._id] || ''}
                                onChange={(e) =>
                                  setNoteInputs((prev) => ({ ...prev, [item._id]: e.target.value }))
                                }
                                placeholder="Add review notes or mandatory rejection reason..."
                                className="min-h-[40px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-navy-900 placeholder:text-slate-500"
                              />
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {item.status !== 'verified' && (
                                <button
                                  type="button"
                                  disabled={busyId === item._id}
                                  onClick={() => void submitDecision(item._id, 'verified')}
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  Approve
                                </button>
                              )}
                              {(item.status === 'pending' || item.status === 'resubmission_required') && (
                                <button
                                  type="button"
                                  disabled={busyId === item._id}
                                  onClick={() => void submitDecision(item._id, 'rejected')}
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                                >
                                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                  Reject
                                </button>
                              )}
                              {item.status === 'verified' && (
                                <button
                                  type="button"
                                  disabled={busyId === item._id}
                                  onClick={() => void submitDecision(item._id, 'revoked')}
                                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-rose-300 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                                >
                                  Revoke
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-1 flex items-center gap-2 text-lg font-bold text-[#0f2650]">
                  <Globe className="h-5 w-5 text-[#1c59df]" aria-hidden="true" />
                  Investment Jurisdiction Allowlist
                </h2>
                <p className="mb-4 text-sm text-slate-600">
                  Investment publishing stays disabled by default until legal approval is recorded.
                </p>

                {jurisError ? (
                  <div
                    role="alert"
                    className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                  >
                    <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{jurisError}</span>
                  </div>
                ) : jurisdictions.length === 0 ? (
                  <p className="text-sm text-slate-600">No jurisdiction rules configured yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {jurisdictions.map((j) => (
                      <div
                        key={j._id}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 p-3.5"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[#0f2650]">
                            {j.countryName} ({j.countryCode})
                          </div>
                          <div className="mt-0.5 line-clamp-1 text-xs text-slate-600">
                            {j.requiredDisclaimers}
                          </div>
                        </div>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                            j.isPublishingEnabled
                              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-slate-100 text-slate-700'
                          }`}
                        >
                          <Lock className="h-3 w-3" aria-hidden="true" />
                          {j.isPublishingEnabled ? 'Enabled' : 'Disabled (Default)'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* Audit Log Tab */}
          {activeTab === 'audit' && (
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-1 flex items-center gap-2 text-xl font-bold text-[#0f2650]">
                <History className="h-5 w-5 text-[#1c59df]" aria-hidden="true" />
                Admin Audit Log
              </h2>
              <p className="mb-5 text-sm text-slate-600">
                Latest 50 governance actions executed against listings, events, entities, and verifications.
              </p>

              {auditError ? (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
                >
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{auditError}</span>
                </div>
              ) : auditLogs.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-600">
                  No admin actions recorded yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {auditLogs.map((log) => (
                    <div
                      key={log._id}
                      className="space-y-1 rounded-2xl border border-slate-200 p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-bold text-[#0f2650]">{log.action}</span>
                        <span className="text-slate-500">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-slate-700">
                        Target: <span className="font-medium">{log.targetType}</span> · Admin:{' '}
                        {log.adminUserId?.fullName || 'System Admin'}
                      </div>
                      {log.reason && <div className="text-slate-600">Note: {log.reason}</div>}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
