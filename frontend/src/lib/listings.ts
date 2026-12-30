/** Presentation helpers shared by every listing and event card. */

const SAMPLE_SUFFIX = /\s*\((?:sample|sample event)\)\s*$/i;

/** Removes the "(Sample)" suffix stored on demo records. Pair with <DemoBadge />. */
export function displayTitle(title: string): string {
  return title.replace(SAMPLE_SUFFIX, '');
}

export function isDemoRecord(record: { title: string; isSampleSeed?: boolean }): boolean {
  return Boolean(record.isSampleSeed) || SAMPLE_SUFFIX.test(record.title);
}

export interface CategoryTheme {
  image: string;
  /** Tailwind gradient stops laid over the image. Keep opaque enough for white text. */
  overlay: string;
}

const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  franchise: {
    image: '/images/card-franchise.jpg',
    overlay: 'from-[#0F4EC7]/95 via-[#0F4EC7]/80 to-[#0B1F44]/60',
  },
  business_for_sale: {
    image: '/images/card-business.jpg',
    overlay: 'from-[#0B1F44]/95 via-[#122D5E]/85 to-[#1E4A94]/55',
  },
  joint_venture: {
    image: '/images/card-partnership.jpg',
    overlay: 'from-[#0B4A5E]/95 via-[#0E6A80]/85 to-[#0B1F44]/60',
  },
  strategic_partnership: {
    image: '/images/card-partnership.jpg',
    overlay: 'from-[#312E81]/95 via-[#4338CA]/80 to-[#0B1F44]/60',
  },
  investment: {
    image: '/images/hero-cityscape.jpg',
    overlay: 'from-[#065F46]/95 via-[#047857]/80 to-[#0B1F44]/60',
  },
};

export function getCategoryTheme(opportunityType: string): CategoryTheme {
  return CATEGORY_THEMES[opportunityType] ?? CATEGORY_THEMES.franchise;
}

/** Matches the `status` enum in backend/src/models/opportunity.model.ts and event.model.ts. */
export const PUBLICATION_STATUS: Record<string, { label: string; className: string }> = {
  draft: { label: 'Draft', className: 'bg-slate-100 text-slate-700 border-slate-200' },
  pending_review: {
    label: 'Pending review',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  published: { label: 'Live', className: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  rejected: { label: 'Rejected', className: 'bg-rose-50 text-rose-700 border-rose-200' },
  paused: { label: 'Paused', className: 'bg-sky-50 text-sky-800 border-sky-200' },
  archived: { label: 'Archived', className: 'bg-slate-100 text-slate-600 border-slate-200' },
  cancelled: { label: 'Cancelled', className: 'bg-rose-50 text-rose-700 border-rose-200' },
  completed: { label: 'Completed', className: 'bg-slate-100 text-slate-600 border-slate-200' },
};

/** Same roles the API accepts on POST /events. */
export function canSubmitEvents(roles: string[]): boolean {
  return ['event_organiser', 'franchise_brand', 'admin'].some((role) => roles.includes(role));
}
