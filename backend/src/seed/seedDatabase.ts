import { logger } from '../config/logger';
import {
  EventModel,
  InvestmentJurisdictionModel,
  OpportunityModel,
  OrganizationModel,
  UserModel,
  VerificationRequestModel,
} from '../models';
import { hashPassword } from '../utils/password';

/**
 * Ensures demonstration users, organizations, opportunities, events, and default
 * investment jurisdictions exist in MongoDB without colliding with existing records.
 */
export async function seedDatabaseIfEmpty(): Promise<void> {
  const now = new Date();
  const demoPasswordHash = await hashPassword('DemoPass123!');

  let investorUser = await UserModel.findOne({ email: 'investor@demo.franchisedunia.local' });
  if (!investorUser) {
    investorUser = await UserModel.create({
      email: 'investor@demo.franchisedunia.local',
      passwordHash: demoPasswordHash,
      fullName: 'Aarav Mehta (Demo Investor)',
      headline: 'Multi-Unit Franchise & SME Acquisition Investor',
      country: 'India',
      bio: 'Evaluating scalable food, retail, and B2B technology opportunities across APAC and Europe.',
      roles: ['registered_user', 'investor', 'entrepreneur'],
      emailVerified: true,
      acceptedTermsAt: now,
      acceptedTermsVersion: '2026-12-01',
      acceptedPrivacyVersion: '2026-12-01',
      onboardingCompleted: true,
    });
  }

  let brandUser = await UserModel.findOne({ email: 'brand@demo.franchisedunia.local' });
  if (!brandUser) {
    brandUser = await UserModel.create({
      email: 'brand@demo.franchisedunia.local',
      passwordHash: demoPasswordHash,
      fullName: 'Elena Vance (Demo Brand Owner)',
      headline: 'Expansion Director — Urban Brew & Horizon Group',
      country: 'United Kingdom',
      bio: 'Expanding specialty hospitality franchises and managing regional strategic partnerships.',
      roles: ['registered_user', 'franchise_brand', 'business_owner', 'event_organiser'],
      emailVerified: true,
      acceptedTermsAt: now,
      acceptedTermsVersion: '2026-12-01',
      acceptedPrivacyVersion: '2026-12-01',
      onboardingCompleted: true,
    });
  }

  let adminUser = await UserModel.findOne({ email: 'admin@demo.franchisedunia.local' });
  if (!adminUser) {
    adminUser = await UserModel.create({
      email: 'admin@demo.franchisedunia.local',
      passwordHash: demoPasswordHash,
      fullName: 'Platform Compliance Admin (Demo)',
      headline: 'FranchiseDunia Verification & Moderation Lead',
      country: 'Singapore',
      roles: ['registered_user', 'admin'],
      emailVerified: true,
      acceptedTermsAt: now,
      acceptedTermsVersion: '2026-12-01',
      acceptedPrivacyVersion: '2026-12-01',
      onboardingCompleted: true,
    });
  }

  let urbanBrewOrg = await OrganizationModel.findOne({ slug: 'urban-brew-hospitality-sample' });
  if (!urbanBrewOrg) {
    urbanBrewOrg = await OrganizationModel.create({
      ownerUserId: brandUser._id,
      name: 'Urban Brew Hospitality Group (Sample)',
      slug: 'urban-brew-hospitality-sample',
      entityType: 'franchise_brand',
      tagline: 'Specialty espresso kiosks and neighborhood cafes',
      description:
        'Sample organization demonstrating verified brand storefronts, training playbooks, and international franchise expansion.',
      headquartersCountry: 'United Kingdom',
      headquartersCity: 'London',
      websiteUrl: 'https://example.com/urban-brew',
      foundedYear: 2019,
      verificationStatus: 'verified',
    });
  }

  let horizonOrg = await OrganizationModel.findOne({ slug: 'horizon-commercial-ventures-sample' });
  if (!horizonOrg) {
    horizonOrg = await OrganizationModel.create({
      ownerUserId: brandUser._id,
      name: 'Horizon Commercial Ventures (Sample)',
      slug: 'horizon-commercial-ventures-sample',
      entityType: 'company',
      tagline: 'Cross-border business exits, partnerships, and trade summits',
      description:
        'Sample multi-category organization hosting confidential SME exits, joint ventures, and international exhibitions.',
      headquartersCountry: 'Singapore',
      headquartersCity: 'Singapore',
      websiteUrl: 'https://example.com/horizon',
      foundedYear: 2017,
      verificationStatus: 'pending',
    });
  }

  const oppCount = await OpportunityModel.countDocuments();
  if (oppCount === 0) {
    await OpportunityModel.create([
      {
        organizationId: urbanBrewOrg._id,
        ownerUserId: brandUser._id,
        opportunityType: 'franchise',
        sector: 'Food & Beverage',
        title: 'Urban Brew Coffee — Express & High-Street Franchise (Sample)',
        slug: 'urban-brew-coffee-franchise-sample',
        summary:
          'Turnkey specialty coffee kiosk and cafe franchise with centralized roasting supply and barista training.',
        description:
          'Sample demonstration franchise opportunity showing structured capital ranges, royalty basis points, unit formats, and regional expansion targets.',
        country: 'United Kingdom',
        city: 'London',
        targetRegions: ['United Kingdom', 'United Arab Emirates', 'India', 'Singapore'],
        currency: 'GBP',
        financialMinMinor: 6500000,
        financialMaxMinor: 14000000,
        confidentialMode: false,
        details: {
          franchiseFeeMinor: 2000000,
          royaltyBps: 600,
          liquidCapitalMinMinor: 4500000,
          unitFormats: ['Transit Kiosk', 'High-Street Cafe'],
          supportSummary: '4-week launch training, site-selection scoring, centralized bean supply',
          contractYears: 5,
        },
        highlights: ['Turnkey kiosk & cafe formats', '6.00% ongoing royalty', 'Multi-unit rights available'],
        status: 'published',
        verificationStatus: 'verified',
        editorialFeatured: { isFeatured: true, featuredAt: now, featuredByAdminId: adminUser._id },
        isSampleSeed: true,
      },
      {
        organizationId: urbanBrewOrg._id,
        ownerUserId: brandUser._id,
        opportunityType: 'franchise',
        sector: 'Education & EdTech',
        title: 'SparkLab STEM & Robotics Learning Studio (Sample)',
        slug: 'sparklab-stem-robotics-franchise-sample',
        summary:
          'After-school robotics, AI literacy, and coding studio franchise built for suburban family hubs.',
        description:
          'Sample education franchise highlighting low-footprint classroom design, recurring term tuition, and full instructor certification.',
        country: 'Canada',
        city: 'Toronto',
        targetRegions: ['Canada', 'United States', 'United Kingdom'],
        currency: 'CAD',
        financialMinMinor: 4500000,
        financialMaxMinor: 8500000,
        confidentialMode: false,
        details: {
          franchiseFeeMinor: 1800000,
          royaltyBps: 550,
          liquidCapitalMinMinor: 3000000,
          unitFormats: ['Neighborhood Studio', 'School Partner Lab'],
          supportSummary: 'Licensed STEM curriculum, instructor bootcamp, CRM launch kit',
          contractYears: 5,
        },
        highlights: ['Recurring term enrollments', '5.50% royalty', 'Protected postal territory'],
        status: 'published',
        verificationStatus: 'verified',
        editorialFeatured: { isFeatured: true, featuredAt: now, featuredByAdminId: adminUser._id },
        isSampleSeed: true,
      },
      {
        organizationId: urbanBrewOrg._id,
        ownerUserId: brandUser._id,
        opportunityType: 'franchise',
        sector: 'Health & Wellness',
        title: 'AeroPulse Recovery & Cryo Wellness Lounge (Sample)',
        slug: 'aeropulse-recovery-wellness-franchise-sample',
        summary:
          'Modern athletic recovery, contrast therapy, and longevity lounge franchise for urban fitness districts.',
        description:
          'Sample wellness franchise demonstrating multi-currency support and structured comparison fields across global markets.',
        country: 'India',
        city: 'Bengaluru',
        targetRegions: ['India', 'United Arab Emirates', 'Singapore'],
        currency: 'INR',
        financialMinMinor: 350000000,
        financialMaxMinor: 600000000,
        confidentialMode: false,
        details: {
          franchiseFeeMinor: 80000000,
          royaltyBps: 700,
          liquidCapitalMinMinor: 250000000,
          unitFormats: ['Flagship Lounge', 'Boutique Studio'],
          supportSummary: 'Equipment sourcing, clinical protocol SOPs, digital booking engine',
          contractYears: 7,
        },
        highlights: ['High-margin membership model', '7.00% royalty', 'Equipment vendor financing'],
        status: 'published',
        verificationStatus: 'unverified',
        isSampleSeed: true,
      },
      {
        organizationId: horizonOrg._id,
        ownerUserId: brandUser._id,
        opportunityType: 'business_for_sale',
        sector: 'B2B SaaS & Logistics',
        title: 'Profitable B2B Fleet Telemetry SaaS Platform (Sample)',
        slug: 'b2b-fleet-telemetry-saas-sale-sample',
        summary:
          'Confidential teaser for an established B2B fleet dispatch SaaS company with recurring commercial contracts.',
        description:
          'Sample business-for-sale listing demonstrating confidential mode: exact legal name and sensitive diligence summaries stay masked until the owner approves a buyer connection.',
        country: 'United States',
        city: 'Austin, TX',
        targetRegions: ['United States', 'Canada'],
        currency: 'USD',
        financialMinMinor: 42000000,
        financialMaxMinor: 42000000,
        confidentialMode: true,
        confidentialDetails: {
          legalEntityName: 'FleetPulse Systems LLC (Sample Confidential Entity)',
          exactAddress: '400 Congress Ave, Suite 1200, Austin, TX (Sample)',
          diligenceSummary:
            '24-month trailing ARR ledger and customer retention cohort summary (Sample).',
        },
        details: {
          yearEstablished: 2018,
          employeeRange: '10–20',
          sellerFinancing: true,
          supportSummary: '90-day founder engineering and sales transition included',
        },
        highlights: ['Confidential teaser mode active', 'Seller financing optional', '90-day founder handover'],
        status: 'published',
        verificationStatus: 'verified',
        editorialFeatured: { isFeatured: true, featuredAt: now, featuredByAdminId: adminUser._id },
        isSampleSeed: true,
      },
      {
        organizationId: horizonOrg._id,
        ownerUserId: brandUser._id,
        opportunityType: 'joint_venture',
        sector: 'Manufacturing & Sustainability',
        title: 'Molded-Fiber Sustainable Packaging Manufacturing JV (Sample)',
        slug: 'sustainable-packaging-manufacturing-jv-sample',
        summary:
          'Co-investment and regional distribution joint venture seeking food-service packaging distribution partners.',
        description:
          'Sample joint venture listing connecting manufacturing IP and plant capacity with regional distribution partners.',
        country: 'India',
        city: 'Pune',
        targetRegions: ['India', 'United Kingdom', 'Germany'],
        currency: 'INR',
        financialMinMinor: 150000000,
        financialMaxMinor: 300000000,
        confidentialMode: false,
        details: {
          proposedStructure: '60/40 Joint Venture SPV or Exclusive Distribution + Minority Equity',
          partnerSought: 'Commercial QSR & grocery supply-chain distributor',
        },
        highlights: ['Export-ready certified facility', 'Shared SPV equity option', 'QSR demand pipeline'],
        status: 'published',
        verificationStatus: 'verified',
        isSampleSeed: true,
      },
      {
        organizationId: horizonOrg._id,
        ownerUserId: brandUser._id,
        opportunityType: 'strategic_partnership',
        sector: 'Healthcare & MedTech',
        title: 'Preventive Diagnostic Screening Distribution Alliance (Sample)',
        slug: 'diagnostic-screening-distribution-alliance-sample',
        summary:
          'Strategic commercial partnership seeking licensed wellness and clinic distributors across MENA.',
        description:
          'Sample strategic partnership listing demonstrating non-acquisition commercial alliances and master licensing.',
        country: 'United Arab Emirates',
        city: 'Dubai',
        targetRegions: ['United Arab Emirates', 'Saudi Arabia', 'Singapore'],
        currency: 'USD',
        financialMinMinor: 0,
        financialMaxMinor: 0,
        confidentialMode: false,
        details: {
          partnershipModel: 'Master Regional Distribution & Co-Marketing Alliance',
          partnerSought: 'Licensed healthcare & corporate wellness distributors',
        },
        highlights: ['Zero equity dilution required', 'Co-branded launch budget', 'MENA exclusivity options'],
        status: 'published',
        verificationStatus: 'verified',
        editorialFeatured: { isFeatured: true, featuredAt: now, featuredByAdminId: adminUser._id },
        isSampleSeed: true,
      },
    ]);
  }

  const sampleEventCount = await EventModel.countDocuments({ isSampleSeed: true });
  if (sampleEventCount === 0) {
    await EventModel.create([
      {
        organiserUserId: brandUser._id,
        organizationId: horizonOrg._id,
        title: 'Global Franchise & Multi-Unit Expansion Summit (Sample)',
        slug: 'global-franchise-expansion-summit-sample',
        category: 'Franchise Expo',
        summary: 'Connect directly with international franchisors, area developers, and advisory panels.',
        description:
          'Sample hybrid exhibition featuring brand discovery pavilions, unit-economics workshops, and structured 1:1 networking sessions.',
        format: 'hybrid',
        ticketingType: 'free_rsvp',
        startAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
        endAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 31),
        timezone: 'Europe/London',
        country: 'United Kingdom',
        city: 'London',
        venueName: 'ExCeL Docklands Conference Center (Sample)',
        virtualJoinUrl: 'https://example.com/events/london-summit-stream',
        capacity: 250,
        registeredCount: 1,
        status: 'published',
        isSampleSeed: true,
      },
      {
        organiserUserId: brandUser._id,
        organizationId: horizonOrg._id,
        title: 'Mumbai Franchise & Business Partnership Conclave (Sample)',
        slug: 'mumbai-franchise-partnership-conclave-sample',
        category: 'City Networking Expo',
        summary: 'City-level networking forum for Indian entrepreneurs, franchise brands, and JV partners.',
        description:
          'Sample in-person city exhibition bringing together emerging domestic brands and regional franchise investors.',
        format: 'in_person',
        ticketingType: 'free_rsvp',
        startAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 45),
        endAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 45 + 1000 * 60 * 60 * 7),
        timezone: 'Asia/Kolkata',
        country: 'India',
        city: 'Mumbai',
        venueName: 'BKC Trade Convention Hall (Sample)',
        capacity: 180,
        registeredCount: 0,
        status: 'published',
        isSampleSeed: true,
      },
      {
        organiserUserId: brandUser._id,
        organizationId: horizonOrg._id,
        title: 'Cross-Border Joint Venture & Deal Flow Forum (Sample)',
        slug: 'cross-border-jv-deal-flow-forum-sample',
        category: 'Strategic Networking',
        summary: 'Virtual interactive roundtable on structuring international joint ventures and licensing.',
        description:
          'Sample virtual briefing connecting founders, corporate innovation teams, and strategic alliance leads.',
        format: 'virtual',
        ticketingType: 'free_rsvp',
        startAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 20),
        endAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 20 + 1000 * 60 * 60 * 3),
        timezone: 'UTC',
        country: 'Global',
        city: 'Virtual',
        virtualJoinUrl: 'https://example.com/events/cross-border-jv-live',
        capacity: 500,
        registeredCount: 0,
        status: 'published',
        isSampleSeed: true,
      },
      {
        organiserUserId: brandUser._id,
        organizationId: horizonOrg._id,
        title: 'APAC SME Acquisition & Growth Exhibition (Sample)',
        slug: 'apac-sme-acquisition-exhibition-sample',
        category: 'Business Expo',
        summary: 'Regional exhibition linking exiting SME business owners, acquirers, and advisors.',
        description:
          'Sample paid external-ticketed exhibition demonstrating external registration URL routing for paid events in MVP.',
        format: 'in_person',
        ticketingType: 'external_paid',
        externalRegistrationUrl: 'https://example.com/apac-expo-tickets',
        startAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60),
        endAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 61),
        timezone: 'Asia/Singapore',
        country: 'Singapore',
        city: 'Singapore',
        venueName: 'Marina Sands Expo Hall (Sample)',
        capacity: 400,
        registeredCount: 0,
        status: 'published',
        isSampleSeed: true,
      },
    ]);
  }

  const verCount = await VerificationRequestModel.countDocuments();
  if (verCount === 0) {
    await VerificationRequestModel.create({
      targetType: 'organization',
      targetId: horizonOrg._id,
      submittedByUserId: brandUser._id,
      legalEntityName: 'Horizon Commercial Ventures Pte. Ltd. (Sample)',
      registrationNumber: '201712345K-SAMPLE',
      jurisdictionCountry: 'Singapore',
      officialWebsite: 'https://example.com/horizon',
      supportingNotes: 'Sample verification request ready for live Admin Queue demonstration.',
      status: 'pending',
    });
  }

  const jurCount = await InvestmentJurisdictionModel.countDocuments();
  if (jurCount === 0) {
    await InvestmentJurisdictionModel.create([
      { countryCode: 'US', countryName: 'United States', isPublishingEnabled: false },
      { countryCode: 'GB', countryName: 'United Kingdom', isPublishingEnabled: false },
      { countryCode: 'IN', countryName: 'India', isPublishingEnabled: false },
      { countryCode: 'SG', countryName: 'Singapore', isPublishingEnabled: false },
      { countryCode: 'AE', countryName: 'United Arab Emirates', isPublishingEnabled: false },
    ]);
  }

  logger.info('Sample FranchiseDunia MongoDB seed check complete.');
}
