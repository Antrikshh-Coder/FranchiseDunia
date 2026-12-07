export type OpportunityCategorySlug =
  | 'franchise'
  | 'business_for_sale'
  | 'joint_venture'
  | 'strategic_partnership'
  | 'investment';

export type CategoryFilterSlug = OpportunityCategorySlug | 'events' | 'all';

export interface DemoOpportunity {
  id: string;
  slug: string;
  title: string;
  category: OpportunityCategorySlug;
  categoryLabel: string;
  country: string;
  city: string;
  currency: string;
  financialMinMinor: number;
  financialMaxMinor: number;
  financialLabel: string;
  shortDescription: string;
  fullDescription: string;
  highlights: string[];
  isDemoData: true;
  visualAccent: 'royal' | 'navy' | 'teal' | 'indigo' | 'sky';
}

export interface DemoEvent {
  id: string;
  slug: string;
  title: string;
  category: string;
  format: 'In-Person' | 'Virtual' | 'Hybrid';
  dateLabel: string;
  country: string;
  city: string;
  ticketingType: 'free_rsvp' | 'external_paid';
  shortDescription: string;
  isDemoData: true;
}

export interface CategoryTile {
  id: string;
  slug: CategoryFilterSlug;
  title: string;
  description: string;
  href: string;
}
