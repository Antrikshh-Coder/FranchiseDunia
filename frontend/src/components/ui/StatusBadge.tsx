import { PUBLICATION_STATUS } from '@/lib/listings';

export function StatusBadge({ status }: { status: string }) {
  const config = PUBLICATION_STATUS[status] ?? {
    label: status.replace(/_/g, ' '),
    className: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${config.className}`}
    >
      {config.label}
    </span>
  );
}
