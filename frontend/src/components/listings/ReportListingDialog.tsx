'use client';

import { Loader2 } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import { useToast } from '@/context/ToastContext';
import { ApiClientError } from '@/lib/api';
import { REPORT_REASONS, reportOpportunity, type ReportReason } from '@/lib/sprintApi';

interface ReportListingDialogProps {
  listing: { _id: string; title: string };
  token?: string | null;
  onClose: () => void;
  onReported: () => void;
}

const FIELD_CLASS =
  'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/30';

export function ReportListingDialog({ listing, token, onClose, onReported }: ReportListingDialogProps) {
  const toast = useToast();
  const id = useId();
  const [reason, setReason] = useState<ReportReason>('misleading');
  const [details, setDetails] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (reason === 'other' && !details.trim()) {
      setError('Tell us what is wrong with this listing.');
      document.getElementById(`${id}-details`)?.focus();
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await reportOpportunity(listing._id, { reason, details: details.trim() }, token);
      toast.success('Thank you. Our team will review this listing.');
      onReported();
    } catch (err) {
      if (err instanceof ApiClientError && err.code === 'ALREADY_REPORTED') {
        toast.info(err.message);
        onReported();
        return;
      }
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Could not send the report. Check your connection and try again.'
      );
      setBusy(false);
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title="Report this listing"
      description={`Tell us what is wrong with "${listing.title}". The owner does not see who reported it.`}
      busy={busy}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor={`${id}-reason`} className="block text-sm font-semibold text-navy-900">
            Reason
          </label>
          <select
            id={`${id}-reason`}
            value={reason}
            onChange={(e) => setReason(e.target.value as ReportReason)}
            className={FIELD_CLASS}
          >
            {REPORT_REASONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-details`} className="block text-sm font-semibold text-navy-900">
            Details{reason === 'other' ? '' : ' (optional)'}
          </label>
          <textarea
            id={`${id}-details`}
            rows={4}
            maxLength={1000}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className={FIELD_CLASS}
          />
        </div>
        {error && (
          <p id={`${id}-error`} role="alert" className="text-sm text-rose-700">
            {error}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="min-h-[40px] rounded-full border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-rose-600 px-5 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Send report
          </button>
        </div>
      </form>
    </Dialog>
  );
}
