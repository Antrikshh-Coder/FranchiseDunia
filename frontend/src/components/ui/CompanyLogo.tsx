import { Lock } from 'lucide-react';
import { DEMO_LOGOS } from '@/data/demoLogos';
import { displayTitle } from '@/lib/listings';

interface CompanyLogoProps {
  /** Brand or organisation name. Its initials are used when there is no logo. */
  name: string;
  /** True for our own demo records. Only these can use the artwork in data/demoLogos. */
  isDemo?: boolean;
  slug?: string;
  organizationSlug?: string;
  /** Uploaded logo. The API does not send one yet, so this is ready for when it does. */
  logoUrl?: string | null;
  /** Confidential listings never show a brand, so that the seller cannot be recognised. */
  confidential?: boolean;
  size?: 'md' | 'lg';
}

const MONOGRAM_COLOURS = ['#0F4EC7', '#0F766E', '#6D28D9', '#9F1239', '#9A3412', '#122D5E'];

function initialsOf(name: string): string {
  const words = name.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? '?').slice(0, 2);
  return letters.toUpperCase();
}

function colourOf(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) >>> 0;
  return MONOGRAM_COLOURS[hash % MONOGRAM_COLOURS.length];
}

/** Square brand mark: uploaded logo, demo artwork, or initials, in that order. */
export function CompanyLogo({
  name,
  isDemo,
  slug = '',
  organizationSlug = '',
  logoUrl,
  confidential,
  size = 'md',
}: CompanyLogoProps) {
  const frame = `flex shrink-0 items-center justify-center overflow-hidden rounded-xl shadow-sm ring-1 ring-slate-900/10 ${
    size === 'lg' ? 'h-16 w-16' : 'h-12 w-12'
  }`;

  if (confidential) {
    return (
      <span className={`${frame} bg-slate-100 text-slate-600`} title="Brand hidden by the owner">
        <Lock className={size === 'lg' ? 'h-7 w-7' : 'h-5 w-5'} aria-hidden="true" />
      </span>
    );
  }

  if (logoUrl) {
    return (
      <span className={`${frame} bg-white`}>
        {/* Uploaded logos can come from any host, which next/image does not allow. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoUrl} alt="" loading="lazy" className="h-full w-full object-contain p-1" />
      </span>
    );
  }

  const mark = isDemo ? (DEMO_LOGOS[slug] ?? DEMO_LOGOS[organizationSlug]) : undefined;
  if (mark) {
    return (
      <span className={frame} style={{ backgroundColor: mark.background }}>
        <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden="true">
          {mark.art}
        </svg>
      </span>
    );
  }

  const label = displayTitle(name);
  return (
    <span
      className={`${frame} font-display font-extrabold text-white ${size === 'lg' ? 'text-xl' : 'text-base'}`}
      style={{ backgroundColor: colourOf(label) }}
      aria-hidden="true"
    >
      {initialsOf(label)}
    </span>
  );
}
