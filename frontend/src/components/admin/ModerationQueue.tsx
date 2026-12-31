'use client';

import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Loader2,
  MessageSquareWarning,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { ModerationDecisionDialog } from '@/components/admin/ModerationDecisionDialog';
import { DemoBadge } from '@/components/ui/DemoBadge';
import { FilterPills } from '@/components/ui/FilterPills';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/context/ToastContext';
import { ApiClientError } from '@/lib/api';
import {
  formatBpsAsPercent,
  formatFinancialRange,
  formatMinorCurrency,
  formatOpportunityTypeLabel,
} from '@/lib/formatters';
import { displayTitle, isDemoRecord } from '@/lib/listings';
import {
  decideAdminEvent,
  decideAdminOpportunity,
  formatSprintApiError,
  listAdminEvents,
  listAdminOpportunities,
  type AdminEventItem,
  type AdminOpportunityItem,
  type ModerationDecision,
} from '@/lib/sprintApi';

export type ModerationQueueKind = 'listings' | 'events';

interface QueueRow {
  _id: string;
  title: string;
  isSampleSeed?: boolean;
  typeLabel: string;
  ownerName: string;
  location: string;
  detailMetric: string;
  submittedAt: string;
  status: string;
  summary?: string;
  description?: string;
  moderationReason?: string | null;
  /** Everything else the public will see, so that nothing goes live unread. */
  facts: Array<{ label: string; value: string }>;
}

const LISTING_STATUS_OPTIONS = [
  { value: 'pending_review', label: 'Pending review' },
  { value: 'published', label: 'Live' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'paused', label: 'Paused' },
  { value: 'draft', label: 'Draft' },
  { value: 'archived', label: 'Archived' },
  { value: 'all', label: 'All' },
];

const EVENT_STATUS_OPTIONS = [
  { value: 'pending_review', label: 'Pending review' },
  { value: 'published', label: 'Live' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'draft', label: 'Draft' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'completed', label: 'Completed' },
  { value: 'all', label: 'All' },
];

function extractOwnerName(
  userRef?: { fullName?: string; email?: string } | string | null,
  orgRef?: { name?: string } | string | null
): string {
  if (userRef && typeof userRef === 'object' && userRef.fullName) return userRef.fullName;
  if (orgRef && typeof orgRef === 'object' && orgRef.name) return orgRef.name;
  return 'Unknown owner';
}

/** "royaltyBps" becomes "Royalty": the unit is shown with the value. */
function describeDetail(key: string, value: unknown, currency: string) {
  const label = key
    .replace(/(Minor|Bps)$/, '')
    .replace(/([A-Z])/g, ' $1')
    .toLowerCase()
    .replace(/^./, (letter) => letter.toUpperCase());
  if (key.endsWith('Minor') && typeof value === 'number') {
    return { label, value: formatMinorCurrency(value, currency) };
  }
  if (key.endsWith('Bps') && typeof value === 'number') {
    return { label, value: formatBpsAsPercent(value) };
  }
  if (typeof value === 'boolean') return { label, value: value ? 'Yes' : 'No' };
  return { label, value: Array.isArray(value) ? value.join(', ') : String(value ?? '') };
}

function mapOpportunityRow(item: AdminOpportunityItem): QueueRow {
  return {
    _id: item._id,
    title: item.title,
    isSampleSeed: item.isSampleSeed,
    typeLabel: item.sector
      ? `${formatOpportunityTypeLabel(item.opportunityType)} · ${item.sector}`
      : formatOpportunityTypeLabel(item.opportunityType),
    ownerName: extractOwnerName(item.ownerUserId, item.organizationId),
    location: item.city ? `${item.city}, ${item.country}` : item.country,
    detailMetric: formatFinancialRange(item.financialMinMinor, item.financialMaxMinor, item.currency),
    submittedAt: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '—',
    status: item.status,
    summary: item.summary,
    description: item.description,
    moderationReason: item.moderationReason,
    facts: [
      { label: 'Confidential', value: item.confidentialMode ? 'Yes, the owner is hidden' : '' },
      { label: 'Target regions', value: item.targetRegions?.join(', ') ?? '' },
      ...Object.entries(item.details ?? {}).map(([key, value]) =>
        describeDetail(key, value, item.currency)
      ),
      { label: 'Highlights', value: item.highlights?.join(' · ') ?? '' },
    ].filter((fact) => fact.value),
  };
}

function mapEventRow(item: AdminEventItem): QueueRow {
  const formatLabel = item.format ? item.format.replace(/_/g, ' ') : '';
  const typeParts = [item.category, formatLabel].filter(Boolean);
  return {
    _id: item._id,
    title: item.title,
    isSampleSeed: item.isSampleSeed,
    typeLabel: typeParts.join(' · ') || 'Event',
    ownerName: extractOwnerName(item.organiserUserId, item.organizationId),
    location: item.city ? `${item.city}, ${item.country}` : item.country,
    detailMetric: item.startAt ? new Date(item.startAt).toLocaleDateString() : 'Date TBC',
    submittedAt: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '—',
    status: item.status,
    summary: item.summary,
    description: item.description,
    moderationReason: item.moderationReason,
    facts: [
      { label: 'Venue', value: item.venueName ?? '' },
      {
        label: 'Starts',
        value: item.startAt
          ? `${new Date(item.startAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: item.timezone })} (${item.timezone})`
          : '',
      },
      { label: 'Seats', value: item.capacity ? String(item.capacity) : '' },
      { label: 'Ticket link', value: item.externalRegistrationUrl ?? '' },
      { label: 'Online join link', value: item.virtualJoinUrl ?? '' },
    ].filter((fact) => fact.value),
  };
}

/** The server refuses these decisions, so do not offer them. */
function allowedDecisions(status: string): ModerationDecision[] {
  if (['archived', 'cancelled', 'completed'].includes(status)) return [];
  if (status === 'published' || status === 'paused') return ['request_changes', 'reject'];
  if (status === 'rejected') return ['approve', 'request_changes'];
  return ['approve', 'request_changes', 'reject'];
}

interface ModerationQueueProps {
  kind: ModerationQueueKind;
  token?: string | null;
  onDecisionComplete: () => Promise<void> | void;
}

export function ModerationQueue({ kind, token, onDecisionComplete }: ModerationQueueProps) {
  const toast = useToast();
  const [statusFilter, setStatusFilter] = useState('pending_review');
  const [rows, setRows] = useState<QueueRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorState, setErrorState] = useState<{ status?: number; message: string } | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reasonTarget, setReasonTarget] = useState<{
    row: QueueRow;
    decision: Exclude<ModerationDecision, 'approve'>;
  } | null>(null);

  const isListings = kind === 'listings';
  const heading = isListings ? 'Listing Moderation Queue' : 'Event Moderation Queue';
  const subtitle = isListings
    ? 'Review submitted opportunities before they appear on Explore.'
    : 'Review submitted events before they appear on the Events page.';
  const statusOptions = isListings ? LISTING_STATUS_OPTIONS : EVENT_STATUS_OPTIONS;

  const loadQueue = useCallback(async () => {
    setLoading(true);
    setErrorState(null);
    try {
      if (isListings) {
        const res = await listAdminOpportunities(statusFilter, token);
        setRows(res.data.items.map(mapOpportunityRow));
      } else {
        const res = await listAdminEvents(statusFilter, token);
        setRows(res.data.items.map(mapEventRow));
      }
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 404) {
        setErrorState({
          status: 404,
          message: `The ${isListings ? 'listing' : 'event'} moderation endpoint is not available yet (HTTP 404).`,
        });
      } else {
        setErrorState({
          status: err instanceof ApiClientError ? err.status : undefined,
          message: formatSprintApiError(
            err,
            `Could not load the ${isListings ? 'listing' : 'event'} moderation queue.`
          ),
        });
      }
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [isListings, statusFilter, token]);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const handleDecision = async (row: QueueRow, decision: ModerationDecision, reason?: string) => {
    setBusyId(row._id);
    try {
      const payload = reason ? { decision, reason } : { decision };
      if (isListings) {
        await decideAdminOpportunity(row._id, payload, token);
      } else {
        await decideAdminEvent(row._id, payload, token);
      }

      setReasonTarget(null);
      const label =
        decision === 'approve'
          ? 'approved'
          : decision === 'reject'
            ? 'rejected'
            : 'sent back for changes';
      toast.success(`${isListings ? 'Listing' : 'Event'} ${label}.`);
      await Promise.all([loadQueue(), onDecisionComplete()]);
    } catch (err) {
      toast.error(formatSprintApiError(err, 'Could not submit moderation decision.'));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-[#0f2650]">
            <ClipboardList className="h-5 w-5 text-[#1c59df]" aria-hidden="true" />
            {heading}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
        </div>
        <FilterPills
          label={`Filter ${kind} by status`}
          options={statusOptions}
          value={statusFilter}
          onChange={setStatusFilter}
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin text-[#1c59df]" aria-hidden="true" />
          Loading {kind}...
        </div>
      ) : errorState ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center"
        >
          <AlertTriangle className="mx-auto h-8 w-8 text-rose-600" aria-hidden="true" />
          <h3 className="mt-3 text-base font-bold text-rose-900">
            {errorState.status === 404 ? 'Not available yet' : 'Could not load queue'}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-rose-800">{errorState.message}</p>
          <button
            type="button"
            onClick={() => void loadQueue()}
            className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-rose-300 bg-white px-5 py-2 text-sm font-semibold text-rose-900 hover:bg-rose-100"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-600">
          {statusFilter === 'pending_review'
            ? 'Nothing is waiting for review.'
            : 'No submissions match this status.'}
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((row) => {
            const expanded = expandedId === row._id;
            const descId = `moderation-desc-${kind}-${row._id}`;
            const isBusy = busyId === row._id;
            const decisions = allowedDecisions(row.status);

            return (
              <article
                key={row._id}
                className="rounded-2xl border border-slate-200 p-5 transition hover:border-slate-300"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-[#0f2650]">{displayTitle(row.title)}</h3>
                      <StatusBadge status={row.status} />
                      {isDemoRecord(row) && <DemoBadge />}
                    </div>

                    <p className="text-sm text-slate-600">
                      <span className="font-semibold text-navy-900">{row.typeLabel}</span>
                      {' · '}Owner: {row.ownerName}
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span>{row.location}</span>
                      <span>
                        {isListings ? 'Amount: ' : 'Event date: '}
                        <strong className="text-navy-900">{row.detailMetric}</strong>
                      </span>
                      <span>Submitted: {row.submittedAt}</span>
                    </div>

                    {row.moderationReason && (
                      <p className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                        <strong className="font-semibold">Previous note:</strong>{' '}
                        {row.moderationReason}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {decisions.includes('approve') && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDecision(row, 'approve')}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        {isBusy ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        Approve
                      </button>
                    )}
                    {decisions.includes('request_changes') && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setReasonTarget({ row, decision: 'request_changes' })}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                      >
                        <MessageSquareWarning className="h-3.5 w-3.5" aria-hidden="true" />
                        Request changes
                      </button>
                    )}
                    {decisions.includes('reject') && (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setReasonTarget({ row, decision: 'reject' })}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                      >
                        <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        Reject
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={descId}
                    onClick={() => setExpandedId(expanded ? null : row._id)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#1c59df] hover:underline"
                  >
                    {expanded ? (
                      <ChevronUp className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-4 w-4" aria-hidden="true" />
                    )}
                    {expanded ? 'Hide full details' : 'Show full details'}
                  </button>

                  {expanded && (
                    <div
                      id={descId}
                      className="mt-2 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700"
                    >
                      {row.summary && (
                        <p className="font-medium text-navy-900">{row.summary}</p>
                      )}
                      <p className="whitespace-pre-wrap">
                        {row.description || 'No description provided.'}
                      </p>
                      {row.facts.length > 0 && (
                        <dl className="grid gap-x-4 gap-y-2 border-t border-slate-200 pt-3 sm:grid-cols-[160px_1fr]">
                          {row.facts.map((fact) => (
                            <div key={fact.label} className="contents">
                              <dt className="font-semibold text-navy-900">{fact.label}</dt>
                              <dd className="min-w-0 break-words">{fact.value}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {reasonTarget && (
        <ModerationDecisionDialog
          open={Boolean(reasonTarget)}
          onClose={() => {
            if (!busyId) setReasonTarget(null);
          }}
          itemTitle={displayTitle(reasonTarget.row.title)}
          decision={reasonTarget.decision}
          busy={busyId === reasonTarget.row._id}
          onSubmit={(reason) => handleDecision(reasonTarget.row, reasonTarget.decision, reason)}
        />
      )}
    </section>
  );
}
