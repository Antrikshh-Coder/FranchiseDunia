import type { CategoryTile, DemoEvent, DemoOpportunity } from '@/types/marketplace';

export const OPPORTUNITY_CATEGORIES: CategoryTile[] = [
  {
    id: 'franchises',
    slug: 'franchise',
    title: 'Franchises',
    description: 'Discover top brands',
    href: '/explore?category=franchise',
  },
  {
    id: 'businesses-for-sale',
    slug: 'business_for_sale',
    title: 'Businesses for Sale',
    description: 'Buy established businesses',
    href: '/explore?category=business_for_sale',
  },
  {
    id: 'joint-ventures',
    slug: 'joint_venture',
    title: 'Joint Ventures',
    description: 'Find the right partners',
    href: '/explore?category=joint_venture',
  },
  {
    id: 'partnerships',
    slug: 'strategic_partnership',
    title: 'Partnerships',
    description: 'Grow together',
    href: '/explore?category=strategic_partnership',
  },
  {
    id: 'investments',
    slug: 'investment',
    title: 'Investments',
    description: 'Explore funding options',
    href: '/explore?category=investment',
  },
  {
    id: 'events',
    slug: 'events',
    title: 'Events',
    description: 'Network worldwide',
    href: '/events',
  },
];

/**
 * Clearly labeled demonstration dataset for Phase 1 UI preview.
 * Not real verified listings; live marketplace persistence activates in later phases.
 */
export const DEMO_OPPORTUNITIES: DemoOpportunity[] = [
  {
    id: 'demo-opp-1',
    slug: 'demo-specialty-coffee-franchise-concept',
    title: 'Specialty Coffee & Roastery Concept (Sample)',
    category: 'franchise',
    categoryLabel: 'Franchise Opportunity',
    country: 'United Kingdom',
    city: 'London',
    currency: 'GBP',
    financialMinMinor: 6500000,
    financialMaxMinor: 14000000,
    financialLabel: '£65,000 – £140,000 Est. Setup',
    shortDescription:
      'Sample multi-format espresso bar and roastery franchise concept designed for high-street and transit locations.',
    fullDescription:
      'Illustrative demonstration listing showcasing how franchise terms, training support, and regional territory parameters appear in FranchiseDunia.',
    highlights: ['Single-unit & area rights', 'Centralized roasting supply', '4-week launch playbook'],
    isDemoData: true,
    visualAccent: 'royal',
  },
  {
    id: 'demo-opp-2',
    slug: 'demo-b2b-logistics-software-business-sale',
    title: 'Profitable B2B Fleet SaaS Platform (Sample)',
    category: 'business_for_sale',
    categoryLabel: 'Business for Sale',
    country: 'United States',
    city: 'Austin, TX',
    currency: 'USD',
    financialMinMinor: 42000000,
    financialMaxMinor: 42000000,
    financialLabel: '$420,000 Asking (Sample)',
    shortDescription:
      'Sample confidential teaser for an established SaaS logistics business with recurring commercial contracts.',
    fullDescription:
      'Illustrative demonstration listing showing confidential teaser mode where legal entity names and sensitive diligence files stay hidden until owner approval.',
    highlights: ['Confidential teaser mode', 'Recurring B2B contracts', 'Transition handover included'],
    isDemoData: true,
    visualAccent: 'navy',
  },
  {
    id: 'demo-opp-3',
    slug: 'demo-clean-packaging-joint-venture',
    title: 'Sustainable Packaging Manufacturing JV (Sample)',
    category: 'joint_venture',
    categoryLabel: 'Joint Venture',
    country: 'India',
    city: 'Pune',
    currency: 'INR',
    financialMinMinor: 150000000,
    financialMaxMinor: 300000000,
    financialLabel: '₹15L – ₹30L Partner Contribution (Sample)',
    shortDescription:
      'Sample co-investment and distribution joint venture seeking regional manufacturing and retail distribution allies.',
    fullDescription:
      'Illustrative demonstration listing showing how complementary partners outline contributed IP, capital expectations, and target markets.',
    highlights: ['Shared equity structure', 'Export-ready facility', 'Distribution partner sought'],
    isDemoData: true,
    visualAccent: 'teal',
  },
  {
    id: 'demo-opp-4',
    slug: 'demo-medtech-distribution-partnership',
    title: 'Diagnostic Wellness Distribution Alliance (Sample)',
    category: 'strategic_partnership',
    categoryLabel: 'Strategic Partnership',
    country: 'United Arab Emirates',
    city: 'Dubai',
    currency: 'USD',
    financialMinMinor: 0,
    financialMaxMinor: 0,
    financialLabel: 'Commercial Licensing / Distribution',
    shortDescription:
      'Sample strategic partnership seeking licensed healthcare distributors across MENA hospitality and clinic networks.',
    fullDescription:
      'Illustrative demonstration listing illustrating non-acquisition commercial alliances, master licensing, and channel partnerships.',
    highlights: ['Master channel rights', 'Co-marketing support', 'MENA regional focus'],
    isDemoData: true,
    visualAccent: 'indigo',
  },
  {
    id: 'demo-opp-5',
    slug: 'demo-smart-cold-chain-investment-preview',
    title: 'Modular Cold-Chain Infrastructure Preview (Sample)',
    category: 'investment',
    categoryLabel: 'Investment Opportunity',
    country: 'Singapore',
    city: 'Singapore',
    currency: 'USD',
    financialMinMinor: 10000000,
    financialMaxMinor: 50000000,
    financialLabel: '$100,000 Min Ticket (Sample)',
    shortDescription:
      'Sample informational capital preview. Live investment publishing remains disabled by default pending jurisdiction legal approval.',
    fullDescription:
      'Illustrative demonstration entry only. Per FranchiseDunia compliance policy, live investment publishing is disabled per country until qualified legal sign-off.',
    highlights: ['Jurisdiction-gated workflow', 'Informational preview only', 'Non-broker platform notice'],
    isDemoData: true,
    visualAccent: 'sky',
  },
  {
    id: 'demo-opp-6',
    slug: 'demo-edtech-learning-studio-franchise',
    title: 'STEM Robotics Learning Studio Franchise (Sample)',
    category: 'franchise',
    categoryLabel: 'Franchise Opportunity',
    country: 'Canada',
    city: 'Toronto',
    currency: 'CAD',
    financialMinMinor: 4500000,
    financialMaxMinor: 8500000,
    financialLabel: 'CA$45,000 – CA$85,000 Est. Setup',
    shortDescription:
      'Sample after-school STEM and coding studio franchise model built for suburban education hubs.',
    fullDescription:
      'Illustrative demonstration listing highlighting curriculum licensing, instructor certification, and unit territory availability.',
    highlights: ['Turnkey curriculum', 'Low footprint studio', 'Multi-unit option'],
    isDemoData: true,
    visualAccent: 'royal',
  },
];

export const DEMO_EVENTS: DemoEvent[] = [
  {
    id: 'demo-evt-1',
    slug: 'demo-global-franchise-expansion-summit',
    title: 'Global Franchise Expansion Summit (Sample Event)',
    category: 'Franchise Expo',
    format: 'Hybrid',
    dateLabel: 'March 18, 2027 • 10:00 AM GMT',
    country: 'United Kingdom',
    city: 'London',
    ticketingType: 'free_rsvp',
    shortDescription:
      'Sample international showcase connecting expanding multi-unit franchise brands with prospective regional operators.',
    isDemoData: true,
  },
  {
    id: 'demo-evt-2',
    slug: 'demo-cross-border-jv-deal-forum',
    title: 'Cross-Border Joint Venture & Partner Forum (Sample Event)',
    category: 'Strategic Networking',
    format: 'Virtual',
    dateLabel: 'April 9, 2027 • 2:00 PM UTC',
    country: 'Global (Online)',
    city: 'Virtual',
    ticketingType: 'free_rsvp',
    shortDescription:
      'Sample virtual briefing exploring cross-border licensing, distribution alliances, and market-entry partnerships.',
    isDemoData: true,
  },
  {
    id: 'demo-evt-3',
    slug: 'demo-apac-business-acquisition-expo',
    title: 'APAC Business Acquisition & Growth Expo (Sample Event)',
    category: 'Business Expo',
    format: 'In-Person',
    dateLabel: 'May 14, 2027 • 9:30 AM SGT',
    country: 'Singapore',
    city: 'Marina Bay',
    ticketingType: 'external_paid',
    shortDescription:
      'Sample regional trade exhibition linking exiting SME founders, growth operators, and corporate acquirers.',
    isDemoData: true,
  },
];

export const DEMO_COUNTRIES = [
  'All Countries',
  'United Kingdom',
  'United States',
  'India',
  'United Arab Emirates',
  'Singapore',
  'Canada',
];
