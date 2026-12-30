interface DemoBadgeProps {
  /** Use "dark" on coloured card headers and "light" on white surfaces. */
  tone?: 'light' | 'dark';
}

export function DemoBadge({ tone = 'light' }: DemoBadgeProps) {
  return (
    <span
      title="Sample record shown for demonstration"
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        tone === 'dark'
          ? 'border-amber-200/60 bg-navy-950/60 text-amber-100'
          : 'border-amber-200 bg-amber-50 text-amber-800'
      }`}
    >
      Demo
    </span>
  );
}
