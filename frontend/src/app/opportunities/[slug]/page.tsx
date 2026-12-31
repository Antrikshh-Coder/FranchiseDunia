'use client';

import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Building2,
  CheckCircle2,
  Flag,
  Lock,
  MapPin,
  Pencil,
  Send,
  ShieldCheck,
  Unlock,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { Footer } from '@/components/layout/Footer';
import { ReportListingDialog } from '@/components/listings/ReportListingDialog';
import { Navbar } from '@/components/navigation/Navbar';
import { CompanyLogo } from '@/components/ui/CompanyLogo';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { Dialog } from '@/components/ui/Dialog';
import { WhatsAppShareButton } from '@/components/ui/WhatsAppShareButton';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { DEMO_OPPORTUNITIES } from '@/data/demoMarketplace';
import { ApiClientError, apiFetch } from '@/lib/api';
import {
  formatBpsAsPercent,
  formatFinancialRange,
  formatMinorCurrency,
  formatOpportunityTypeLabel,
} from '@/lib/formatters';
import { displayTitle, isDemoRecord } from '@/lib/listings';

interface OpportunityDetail {
  _id: string;
  slug: string;
  title: string;
  opportunityType: string;
  sector: string;
  summary: string;
  description: string;
  country: string;
  city: string;
  targetRegions: string[];
  currency: string;
  financialMinMinor: number;
  financialMaxMinor: number;
  confidentialMode: boolean;
  confidentialDetails?: {
    legalEntityName?: string;
    exactAddress?: string;
    diligenceSummary?: string;
  };
  details?: Record<string, unknown>;
  highlights: string[];
  verificationStatus: string;
  isSampleSeed?: boolean;
  /** Null on a confidential listing, unless the owner gave this viewer access. */
  ownerUserId?: { _id: string; fullName: string } | null;
  organizationId?: {
    _id: string;
    name: string;
    slug: string;
    verificationStatus: string;
    tagline?: string;
    logoUrl?: string | null;
    headquartersCountry?: string;
  };
}

interface ViewerState {
  isOwner: boolean;
  isSaved: boolean;
  connectionStatus: string | null;
  confidentialAccessGranted: boolean;
}

const ANONYMOUS_VIEWER: ViewerState = {
  isOwner: false,
  isSaved: false,
  connectionStatus: null,
  confidentialAccessGranted: false,
};

export default function OpportunityDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { user, token } = useAuth();
  const toast = useToast();

  const [opportunity, setOpportunity] = useState<OpportunityDetail | null>(null);
  const [viewerState, setViewerState] = useState<ViewerState>(ANONYMOUS_VIEWER);
  // True when the server is offline and we show one of our sample listings instead.
  const [isPreview, setIsPreview] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reported, setReported] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const [introMessage, setIntroMessage] = useState('');
  const [roleContext, setRoleContext] = useState('investor');
  const [connectError, setConnectError] = useState<string | null>(null);
  const [connectSuccess, setConnectSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!params.slug) return;
    apiFetch<{
      opportunity: OpportunityDetail;
      viewerState: ViewerState;
    }>(`/opportunities/${encodeURIComponent(params.slug)}`, { token })
      .then((res) => {
        setOpportunity(res.data.opportunity);
        setViewerState(res.data.viewerState);
        setIsPreview(false);
      })
      .catch((err: unknown) => {
        setLoadFailed(!(err instanceof ApiClientError && err.status === 404));
        const sample = DEMO_OPPORTUNITIES.find((d) => d.slug === params.slug);
        if (sample) {
          setOpportunity({
            _id: sample.id,
            slug: sample.slug,
            title: sample.title,
            opportunityType: sample.category,
            sector: sample.categoryLabel,
            summary: sample.shortDescription,
            description: sample.fullDescription,
            country: sample.country,
            city: sample.city,
            targetRegions: [sample.country],
            currency: sample.currency,
            financialMinMinor: sample.financialMinMinor,
            financialMaxMinor: sample.financialMaxMinor,
            confidentialMode: sample.category === 'business_for_sale',
            highlights: sample.highlights,
            verificationStatus: 'unverified',
            isSampleSeed: true,
          });
          setIsPreview(true);
        } else {
          setOpportunity(null);
        }
      })
      .finally(() => setLoading(false));
  }, [params.slug, token]);

  const handleToggleSave = async () => {
    if (!opportunity) return;
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/opportunities/${opportunity.slug}`)}`);
      return;
    }
    try {
      if (viewerState.isSaved) {
        await apiFetch(`/saved/opportunity/${opportunity._id}`, { method: 'DELETE', token });
        setViewerState((prev) => ({ ...prev, isSaved: false }));
      } else {
        await apiFetch('/saved', {
          method: 'POST',
          token,
          body: JSON.stringify({ targetType: 'opportunity', targetId: opportunity._id }),
        });
        setViewerState((prev) => ({ ...prev, isSaved: true }));
      }
    } catch (err) {
      toast.error(
        err instanceof ApiClientError ? err.message : 'Could not save this. Please try again.'
      );
    }
  };

  const handleOpenConnect = () => {
    if (!opportunity) return;
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/opportunities/${opportunity.slug}`)}`);
      return;
    }
    setConnectError(null);
    setConnectOpen(true);
  };

  // Nobody needs to contact or report themselves, and a preview has no owner to reach.
  const canContactOwner = !isPreview && !viewerState.isOwner;

  const handleOpenReport = () => {
    if (!opportunity) return;
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/opportunities/${opportunity.slug}`)}`);
      return;
    }
    setReportOpen(true);
  };

  const handleSendConnection = async (e: FormEvent) => {
    e.preventDefault();
    if (!opportunity) return;
    setConnectError(null);
    setSubmitting(true);

    try {
      await apiFetch('/connections', {
        method: 'POST',
        token,
        body: JSON.stringify({
          opportunityId: opportunity._id,
          senderRoleContext: roleContext,
          introMessage,
        }),
      });
      setConnectSuccess(true);
      setIntroMessage('');
      setViewerState((prev) => ({ ...prev, connectionStatus: 'pending' }));
      setConnectOpen(false);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setConnectError(err.message);
      } else {
        setConnectError('Could not submit connection request.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-ice-50">
      <div className="bg-gradient-to-b from-[#EDF4FD] to-ice-50">
        <Navbar />
      </div>

      <main className="flex-1 py-10 sm:py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/explore"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-royal-600 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Explore Opportunities
          </Link>

          {loading ? (
            <div className="mt-6 h-[90vh] animate-pulse rounded-3xl bg-white" />
          ) : !opportunity ? (
            <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-12 text-center">
              <h1 className="font-display text-2xl font-bold text-navy-900">
                {loadFailed ? 'Could not load this listing' : 'Opportunity Not Found'}
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                {loadFailed
                  ? 'Check your connection and try again.'
                  : 'This opportunity may no longer be available or is currently unavailable.'}
              </p>
              {loadFailed && (
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-5 min-h-[40px] rounded-full bg-royal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-navy-900"
                >
                  Try again
                </button>
              )}
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              {/* Header Card */}
              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-ice-100 px-3 py-1 text-xs font-semibold text-royal-600">
                      {formatOpportunityTypeLabel(opportunity.opportunityType)}
                    </span>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                      {opportunity.sector}
                    </span>
                    {isDemoRecord(opportunity) && <DemoBadge />}
                    {opportunity.verificationStatus === 'verified' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Admin Verified Entity
                      </span>
                    ) : (
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                        Unverified
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <WhatsAppShareButton
                      title={displayTitle(opportunity.title)}
                      path={`/opportunities/${opportunity.slug}`}
                    />
                    <button
                      type="button"
                      onClick={() => void handleToggleSave()}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                        viewerState.isSaved
                          ? 'border-royal-600 bg-ice-100 text-royal-600'
                          : 'border-slate-200 text-navy-900 hover:border-electric-400'
                      }`}
                    >
                      <Bookmark
                        className={`h-3.5 w-3.5 ${viewerState.isSaved ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                      {viewerState.isSaved ? 'Saved' : 'Save'}
                    </button>

                    {viewerState.isOwner ? (
                      <Link
                        href={`/dashboard/listings/${opportunity._id}/edit`}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-royal-600 px-5 py-2 text-xs font-semibold text-white hover:bg-navy-900"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit your listing
                      </Link>
                    ) : viewerState.connectionStatus ? (
                      <Link
                        href="/dashboard"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-xs font-semibold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Connection {viewerState.connectionStatus}
                      </Link>
                    ) : canContactOwner ? (
                      <button
                        type="button"
                        onClick={handleOpenConnect}
                        className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-royal-600 to-navy-900 px-5 py-2 text-xs font-semibold text-white shadow-md hover:brightness-110"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        Connect with Brand / Owner
                      </button>
                    ) : null}
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-4">
                  <CompanyLogo
                    name={opportunity.organizationId?.name ?? opportunity.title}
                    isDemo={isDemoRecord(opportunity)}
                    slug={opportunity.slug}
                    organizationSlug={opportunity.organizationId?.slug}
                    logoUrl={opportunity.organizationId?.logoUrl}
                    confidential={opportunity.confidentialMode}
                    size="lg"
                  />
                  <h1 className="min-w-0 font-display text-2xl font-extrabold text-navy-900 sm:text-3xl">
                    {displayTitle(opportunity.title)}
                  </h1>
                </div>
                <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                  <MapPin className="h-4 w-4 text-electric-500" aria-hidden="true" />
                  {opportunity.city}, {opportunity.country} • Target Regions:{' '}
                  {opportunity.targetRegions.join(', ')}
                </p>

                <div className="mt-6 grid gap-4 rounded-2xl bg-ice-50 p-5 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-medium text-slate-600">
                      Financial Range ({opportunity.currency})
                    </p>
                    <p className="mt-1 font-mono text-base font-bold text-royal-600">
                      {formatFinancialRange(
                        opportunity.financialMinMinor,
                        opportunity.financialMaxMinor,
                        opportunity.currency
                      )}
                    </p>
                  </div>
                  {typeof opportunity.details?.franchiseFeeMinor === 'number' && (
                    <div>
                      <p className="text-xs font-medium text-slate-600">Initial Franchise Fee</p>
                      <p className="mt-1 font-mono text-base font-bold text-navy-900">
                        {formatMinorCurrency(
                          opportunity.details.franchiseFeeMinor,
                          opportunity.currency
                        )}
                      </p>
                    </div>
                  )}
                  {typeof opportunity.details?.royaltyBps === 'number' && (
                    <div>
                      <p className="text-xs font-medium text-slate-600">Ongoing Royalty</p>
                      <p className="mt-1 font-mono text-base font-bold text-navy-900">
                        {formatBpsAsPercent(opportunity.details.royaltyBps)}
                      </p>
                    </div>
                  )}
                </div>

                {connectSuccess && (
                  <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
                    Connection request sent! Once accepted by the owner, you can chat directly in{' '}
                    <Link href="/dashboard" className="font-bold underline">
                      Dashboard → Messages
                    </Link>
                    .
                  </div>
                )}

                <div className="mt-6 space-y-4">
                  <h2 className="font-display text-lg font-bold text-navy-900">Overview</h2>
                  <p className="text-sm leading-relaxed text-slate-700">{opportunity.description}</p>
                </div>

                {opportunity.highlights.length > 0 && (
                  <div className="mt-6">
                    <h3 className="font-display text-sm font-bold text-navy-900">Key Highlights</h3>
                    <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      {opportunity.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-center gap-2 rounded-xl bg-ice-50 px-3.5 py-2 text-xs font-medium text-navy-900"
                        >
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Confidential Protection Section */}
              {opportunity.confidentialMode && (
                <div className="rounded-3xl border border-slate-200 bg-navy-950 p-6 text-white shadow-lg">
                  <div className="flex items-center gap-2 text-cyan-300">
                    {viewerState.confidentialAccessGranted ? (
                      <Unlock className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <Lock className="h-5 w-5" aria-hidden="true" />
                    )}
                    <h2 className="font-display text-lg font-bold">
                      Confidential Business Details
                    </h2>
                  </div>
                  {viewerState.confidentialAccessGranted && opportunity.confidentialDetails ? (
                    <div className="mt-4 space-y-2 text-sm text-slate-200">
                      <p>
                        <strong>Legal Entity:</strong>{' '}
                        {opportunity.confidentialDetails.legalEntityName}
                      </p>
                      <p>
                        <strong>Address:</strong> {opportunity.confidentialDetails.exactAddress}
                      </p>
                      <p>
                        <strong>Diligence Summary:</strong>{' '}
                        {opportunity.confidentialDetails.diligenceSummary}
                      </p>
                    </div>
                  ) : viewerState.confidentialAccessGranted ? (
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      {viewerState.isOwner
                        ? 'Buyers cannot see your name or organisation until you accept their request and share the details.'
                        : `You have access. This listing is published by ${
                            opportunity.organizationId?.name ?? opportunity.ownerUserId?.fullName ?? 'its owner'
                          }. Ask for documents in your messages.`}
                    </p>
                  ) : (
                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      Legal entity name, street address, and sensitive diligence materials are
                      protected in confidential teaser mode. Submit a connection request and obtain
                      owner approval to unlock access.
                    </p>
                  )}
                </div>
              )}

              {/* Organization & Disclaimer Row */}
              <div className="grid gap-6 md:grid-cols-2">
                {opportunity.organizationId && (
                  <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
                    <div className="flex items-center gap-2 text-royal-600">
                      <Building2 className="h-5 w-5" aria-hidden="true" />
                      <h2 className="font-display text-base font-bold text-navy-900">
                        Published By Organization
                      </h2>
                    </div>
                    <p className="mt-3 font-display text-lg font-bold text-navy-900">
                      {displayTitle(opportunity.organizationId.name)}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      {opportunity.organizationId.tagline ||
                        opportunity.organizationId.headquartersCountry}
                    </p>
                  </div>
                )}

                <div className="rounded-3xl border border-amber-200 bg-amber-50/70 p-6">
                  <div className="flex items-center gap-2 text-amber-800">
                    <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                    <h2 className="font-display text-base font-bold">
                      Due Diligence & Non-Guarantee Disclaimer
                    </h2>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-amber-900">
                    Figures shown are supplied by the listing owner. Admin verification confirms
                    entity document review only and is never a financial endorsement or guarantee.
                    Perform independent legal and financial due diligence before signing any
                    agreement.
                  </p>
                </div>
              </div>

              {canContactOwner && (
                <div className="flex justify-center">
                  <button
                    type="button"
                    disabled={reported}
                    onClick={handleOpenReport}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-slate-600 hover:text-rose-700 disabled:hover:text-slate-600"
                  >
                    <Flag className="h-4 w-4" aria-hidden="true" />
                    {reported ? 'You reported this listing' : 'Report this listing'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {reportOpen && opportunity && (
        <ReportListingDialog
          listing={{ _id: opportunity._id, title: displayTitle(opportunity.title) }}
          token={token}
          onClose={() => setReportOpen(false)}
          onReported={() => {
            setReportOpen(false);
            setReported(true);
          }}
        />
      )}

      {/* Connection Request Modal */}
      <Dialog
        open={connectOpen}
        onClose={() => setConnectOpen(false)}
        title="Connect With Listing Owner"
        description="Send a structured introduction. Once accepted, 1:1 messaging unlocks in your dashboard."
        busy={submitting}
      >
        {connectError && (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700"
          >
            {connectError}
          </div>
        )}

        <form onSubmit={handleSendConnection} className="space-y-4">
          <div>
            <label htmlFor="connect-role" className="block text-xs font-semibold text-navy-900">
              Your Role
            </label>
            <select
              id="connect-role"
              value={roleContext}
              onChange={(e) => setRoleContext(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-ice-50/50 px-3 py-2.5 text-sm text-navy-900"
            >
              <option value="investor">Investor / Franchise Buyer</option>
              <option value="entrepreneur">Entrepreneur</option>
              <option value="strategic_partner">Strategic Partner</option>
            </select>
          </div>

          <div>
            <label htmlFor="connect-message" className="block text-xs font-semibold text-navy-900">
              Introductory Message (min 10 chars)
            </label>
            <textarea
              id="connect-message"
              required
              minLength={10}
              rows={4}
              value={introMessage}
              onChange={(e) => setIntroMessage(e.target.value)}
              placeholder="Share your background, target city/region, and timeline..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-ice-50/50 p-3 text-sm text-navy-900 placeholder:text-slate-500 focus:border-electric-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => setConnectOpen(false)}
              className="min-h-[40px] rounded-full border border-slate-200 px-5 py-2 text-sm font-semibold text-navy-900 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-royal-600 px-5 py-2 text-sm font-semibold text-white hover:bg-navy-900 disabled:opacity-60"
            >
              {submitting ? 'Sending...' : 'Send Request'}
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </form>
      </Dialog>

      <Footer />
    </div>
  );
}
