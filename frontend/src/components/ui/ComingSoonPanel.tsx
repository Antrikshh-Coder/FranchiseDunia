import { Clock } from 'lucide-react';
import Link from 'next/link';

interface ComingSoonPanelProps {
  title: string;
  message: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
}

/** Shown when someone opens the address of a screen whose feature switch is off. */
export function ComingSoonPanel({ title, message, primary, secondary }: ComingSoonPanelProps) {
  return (
    <div className="mx-auto w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-card">
      <Clock className="mx-auto h-10 w-10 text-royal-600" aria-hidden="true" />
      <h1 className="mt-3 font-display text-2xl font-bold text-navy-900">{title}</h1>
      <p className="mt-2 text-sm text-slate-600">{message}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href={primary.href}
          className="inline-flex min-h-[44px] items-center rounded-full bg-royal-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy-900"
        >
          {primary.label}
        </Link>
        {secondary && (
          <Link
            href={secondary.href}
            className="inline-flex min-h-[44px] items-center rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-navy-900 hover:border-electric-400"
          >
            {secondary.label}
          </Link>
        )}
      </div>
    </div>
  );
}
