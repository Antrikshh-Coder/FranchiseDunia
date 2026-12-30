'use client';

import { Loader2 } from 'lucide-react';
import { useEffect, useId, useState, type FormEvent } from 'react';
import { Dialog } from '@/components/ui/Dialog';
import type { ModerationDecision } from '@/lib/sprintApi';

interface ModerationDecisionDialogProps {
  open: boolean;
  onClose: () => void;
  itemTitle: string;
  decision: Exclude<ModerationDecision, 'approve'>;
  busy?: boolean;
  onSubmit: (reason: string) => Promise<void> | void;
}

export function ModerationDecisionDialog({
  open,
  onClose,
  itemTitle,
  decision,
  busy = false,
  onSubmit,
}: ModerationDecisionDialogProps) {
  const fieldId = useId();
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setReason('');
      setError(null);
    }
  }, [open, decision]);

  const isReject = decision === 'reject';
  const heading = isReject ? 'Reject submission' : 'Request changes';
  const description = isReject
    ? `Explain why "${itemTitle}" is being rejected. The owner will see this reason.`
    : `Describe what the owner should update on "${itemTitle}" before resubmitting.`;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = reason.trim();
    if (trimmed.length < 10) {
      setError('Enter a reason of at least 10 characters.');
      document.getElementById(fieldId)?.focus();
      return;
    }
    setError(null);
    void onSubmit(trimmed);
  };

  return (
    <Dialog open={open} onClose={onClose} title={heading} description={description} busy={busy}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor={fieldId} className="block text-sm font-semibold text-navy-900">
            Reason for owner
          </label>
          <textarea
            id={fieldId}
            rows={4}
            maxLength={1000}
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Write clear, specific feedback (at least 10 characters)..."
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${fieldId}-error` : `${fieldId}-hint`}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-500 focus:border-electric-500 focus:outline-none focus:ring-2 focus:ring-electric-500/30"
          />
          {error ? (
            <p id={`${fieldId}-error`} className="mt-1.5 text-sm text-rose-700">
              {error}
            </p>
          ) : (
            <p id={`${fieldId}-hint`} className="mt-1.5 text-xs text-slate-500">
              {reason.trim().length}/10 minimum characters
            </p>
          )}
        </div>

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
            className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold text-white disabled:opacity-50 ${
              isReject ? 'bg-rose-600 hover:bg-rose-700' : 'bg-amber-600 hover:bg-amber-700'
            }`}
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {isReject ? 'Reject' : 'Request changes'}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
