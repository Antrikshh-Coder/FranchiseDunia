'use client';

import { AlertTriangle, CheckCircle2, Flag, Loader2, RefreshCw, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ModerationDecisionDialog } from '@/components/admin/ModerationDecisionDialog';
import { FilterPills } from '@/components/ui/FilterPills';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useToast } from '@/context/ToastContext';
import { displayTitle } from '@/lib/listings';
import {
  REPORT_REASONS,
  decideAdminOpportunity,
  formatSprintApiError,
  listAdminReports,
  resolveAdminReport,
  type AdminReportItem,
} from '@/lib/sprintApi';

type ReportStatus = AdminReportItem['status'];

const STATUS_OPTIONS: Array<{ value: ReportStatus; label: string }> = [
  { value: 'open', label: 'Open' },
  { value: 'resolved', label: 'Resolved' },
];

interface ReportsQueueProps {
  token?: string | null;
  onChange: () => Promise<void> | void;
}

export function ReportsQueue({ token, onChange }: ReportsQueueProps) {
  const toast = useToast();
  const [status, setStatus] = useState<ReportStatus>('open');
  const [reports, setReports] = useState<AdminReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [takedownTarget, setTakedownTarget] = useState<AdminReportItem | null>(null);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await listAdminReports(status, token);
      setReports(res.data.items);
    } catch (err) {
      setReports([]);
      setLoadError(formatSprintApiError(err, 'Could not load the reports.'));
    } finally {
      setLoading(false);
    }
  }, [status, token]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const run = async (report: AdminReportItem, action: () => Promise<unknown>, done: string) => {
    setBusyId(report._id);
    try {
      await action();
      setTakedownTarget(null);
      toast.success(done);
      await Promise.all([loadReports(), onChange()]);
    } catch (err) {
      toast.error(formatSprintApiError(err, 'Could not save. Check your connection and try again.'));
    } finally {
      setBusyId(null);
    }
  };

  const resolve = (report: AdminReportItem) => {
    const note = (notes[report._id] ?? '').trim();
    if (!note) {
      toast.error('Write a short note about what you decided.');
      document.getElementById(`report-note-${report._id}`)?.focus();
      return;
    }
    void run(report, () => resolveAdminReport(report._id, note, token), 'Report resolved.');
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold text-[#0f2650]">
            <Flag className="h-5 w-5 text-[#1c59df]" aria-hidden="true" />
            Reported Listings
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Check each report. Reject the listing if needed, then resolve the report with a note.
          </p>
        </div>
        <FilterPills
          label="Filter reports by status"
          options={STATUS_OPTIONS}
          value={status}
          onChange={setStatus}
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin text-[#1c59df]" aria-hidden="true" />
          Loading reports...
        </div>
      ) : loadError ? (
        <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-rose-600" aria-hidden="true" />
          <p className="mx-auto mt-2 max-w-md text-sm text-rose-800">{loadError}</p>
          <button
            type="button"
            onClick={() => void loadReports()}
            className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-rose-300 bg-white px-5 py-2 text-sm font-semibold text-rose-900 hover:bg-rose-100"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : reports.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-600">
          {status === 'open' ? 'No open reports.' : 'No resolved reports yet.'}
        </p>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => {
            const listing = report.opportunityId;
            const isBusy = busyId === report._id;
            const noteId = `report-note-${report._id}`;
            return (
              <article key={report._id} className="rounded-2xl border border-slate-200 p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-bold text-[#0f2650]">
                    {listing ? displayTitle(listing.title) : 'Deleted listing'}
                  </h3>
                  {listing && <StatusBadge status={listing.status} />}
                </div>
                <p className="mt-1.5 text-sm text-slate-700">
                  <strong className="font-semibold text-navy-900">
                    {REPORT_REASONS.find((option) => option.value === report.reason)?.label ??
                      report.reason}
                  </strong>
                </p>
                {report.details && (
                  <p className="mt-1.5 whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
                    {report.details}
                  </p>
                )}
                <p className="mt-2 break-words text-xs text-slate-600">
                  Reported by{' '}
                  {report.reporterUserId
                    ? `${report.reporterUserId.fullName} (${report.reporterUserId.email})`
                    : 'a deleted account'}{' '}
                  on {new Date(report.createdAt).toLocaleDateString()}
                </p>

                {report.status === 'resolved' ? (
                  <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
                    <strong className="font-semibold">Decision:</strong> {report.resolutionNote}
                  </p>
                ) : (
                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                    <div>
                      <label htmlFor={noteId} className="block text-sm font-semibold text-navy-900">
                        Decision note
                      </label>
                      <input
                        id={noteId}
                        type="text"
                        maxLength={1000}
                        value={notes[report._id] ?? ''}
                        onChange={(e) =>
                          setNotes((prev) => ({ ...prev, [report._id]: e.target.value }))
                        }
                        placeholder="What you checked and decided"
                        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-500 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/30"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => resolve(report)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Resolve report
                      </button>
                      {listing?.status === 'published' && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setTakedownTarget(report)}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
                          >
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            Reject listing
                          </button>
                          <Link
                            href={`/opportunities/${listing.slug}`}
                            target="_blank"
                            className="inline-flex min-h-[40px] items-center px-2 text-xs font-semibold text-[#1c59df] hover:underline"
                          >
                            Open listing
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {takedownTarget?.opportunityId && (
        <ModerationDecisionDialog
          open
          onClose={() => {
            if (!busyId) setTakedownTarget(null);
          }}
          itemTitle={displayTitle(takedownTarget.opportunityId.title)}
          decision="reject"
          busy={busyId === takedownTarget._id}
          onSubmit={(reason) => {
            const listing = takedownTarget.opportunityId;
            if (!listing) return;
            return run(
              takedownTarget,
              () => decideAdminOpportunity(listing._id, { decision: 'reject', reason }, token),
              'Listing rejected and hidden. You can now resolve the report.'
            );
          }}
        />
      )}
    </section>
  );
}
