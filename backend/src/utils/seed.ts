import mongoose from 'mongoose';
import { ENV } from '../config/env.js';
import { User } from '../models/User.js';
import { Brand } from '../models/Brand.js';
import { FranchiseListing } from '../models/FranchiseListing.js';
import { BusinessListing } from '../models/BusinessListing.js';
import { PartnershipListing } from '../models/PartnershipListing.js';
import { Event } from '../models/Event.js';
import { Enquiry } from '../models/Enquiry.js';
import { AuditLog } from '../models/AuditLog.js';
import { Category } from '../models/Category.js';
import {
  INITIAL_USERS,
  INITIAL_BRANDS,
  INITIAL_FRANCHISES,
  INITIAL_BUSINESS_SALES,
  INITIAL_PARTNERSHIPS,
  INITIAL_EVENTS,
  INITIAL_ENQUIRIES,
  INITIAL_AUDIT_LOGS,
} from './mockStore.js';

async function seed() {
  console.log('🌱 Starting FranchiseDunia DB Seed Process...');
  try {
    await mongoose.connect(ENV.MONGODB_URI);
    console.log('Connected to MongoDB for seeding.');

    // Clear existing
    await Promise.all([
      User.deleteMany({}),
      Brand.deleteMany({}),
      FranchiseListing.deleteMany({}),
      BusinessListing.deleteMany({}),
      PartnershipListing.deleteMany({}),
      Event.deleteMany({}),
      Enquiry.deleteMany({}),
      AuditLog.deleteMany({}),
    ]);

    console.log('Cleaned existing records.');

    // Insert users and maintain map of old _id to new Mongo ObjectId
    const userMap = new Map<string, mongoose.Types.ObjectId>();
    for (const u of INITIAL_USERS) {
      const created = await User.create({
        name: u.name,
        email: u.email,
        passwordHash: u.passwordHash,
        phone: u.phone,
        roles: u.roles,
        avatar: u.avatar,
        isEmailVerified: u.isEmailVerified,
        status: u.status,
        verificationStatus: u.verificationStatus,
        profile: u.profile,
      });
      userMap.set(u._id, created._id as mongoose.Types.ObjectId);
    }
    console.log(`✅ Seeded ${userMap.size} users.`);

    // Insert Brands
    const brandMap = new Map<string, mongoose.Types.ObjectId>();
    for (const b of INITIAL_BRANDS) {
      const ownerId = userMap.get(b.owner) || userMap.get('usr_brand_003')!;
      const created = await Brand.create({
        owner: ownerId,
        name: b.name,
        slug: b.slug,
        logo: b.logo,
        tagline: b.tagline,
        description: b.description,
        website: b.website,
        establishedYear: b.establishedYear,
        headquarters: b.headquarters,
        registeredCompanyName: b.registeredCompanyName,
        cinOrGst: b.cinOrGst,
        verificationStatus: b.verificationStatus,
        verificationDocuments: b.verificationDocuments,
        contactEmail: b.contactEmail,
        contactPhone: b.contactPhone,
        totalOutlets: b.totalOutlets,
        featured: b.featured,
        industry: b.industry,
      });
      brandMap.set(b._id, created._id as mongoose.Types.ObjectId);
    }
    console.log(`✅ Seeded ${brandMap.size} brands.`);

    // Insert Franchise Listings
    const franchiseMap = new Map<string, mongoose.Types.ObjectId>();
    for (const f of INITIAL_FRANCHISES) {
      const brandId = brandMap.get(f.brand)!;
      const ownerId = userMap.get(f.owner) || userMap.get('usr_brand_003')!;
      const created = await FranchiseListing.create({
        brand: brandId,
        owner: ownerId,
        title: f.title,
        slug: f.slug,
        industry: f.industry,
        category: f.category,
        description: f.description,
        investmentRange: f.investmentRange,
        franchiseFee: f.franchiseFee,
        royaltyPercentage: f.royaltyPercentage,
        spaceRequired: f.spaceRequired,
        businessModel: f.businessModel,
        availableLocations: f.availableLocations,
        supportProvided: f.supportProvided,
        expectedRoiMonths: f.expectedRoiMonths,
        status: f.status,
        images: f.images,
        documents: f.documents,
        featured: f.featured,
        viewsCount: f.viewsCount,
        enquiriesCount: f.enquiriesCount,
        verificationScope: f.verificationScope,
      });
      franchiseMap.set(f._id, created._id as mongoose.Types.ObjectId);
    }
    console.log(`✅ Seeded ${franchiseMap.size} franchise listings.`);

    // Business Sales
    for (const b of INITIAL_BUSINESS_SALES) {
      const ownerId = userMap.get(b.owner) || userMap.get('usr_seller_004')!;
      await BusinessListing.create({
        owner: ownerId,
        title: b.title,
        businessName: b.businessName,
        isConfidential: b.isConfidential,
        confidentialLabel: b.confidentialLabel,
        industry: b.industry,
        location: b.location,
        askingPrice: b.askingPrice,
        annualRevenue: b.annualRevenue,
        netProfit: b.netProfit,
        inventoryIncluded: b.inventoryIncluded,
        businessAgeYears: b.businessAgeYears,
        reasonForSale: b.reasonForSale,
        description: b.description,
        assetsDescription: b.assetsDescription,
        employeesCount: b.employeesCount,
        status: b.status,
        images: b.images,
        viewsCount: b.viewsCount,
        enquiriesCount: b.enquiriesCount,
        featured: b.featured,
      });
    }
    console.log(`✅ Seeded ${INITIAL_BUSINESS_SALES.length} business sales.`);

    // Partnerships
    for (const p of INITIAL_PARTNERSHIPS) {
      const ownerId = userMap.get(p.owner) || userMap.get('usr_partner_005')!;
      await PartnershipListing.create({
        owner: ownerId,
        title: p.title,
        partnershipType: p.partnershipType,
        industry: p.industry,
        location: p.location,
        requiredContribution: p.requiredContribution,
        capitalRequired: p.capitalRequired,
        offeringDescription: p.offeringDescription,
        objectives: p.objectives,
        targetPartnerProfile: p.targetPartnerProfile,
        status: p.status,
        viewsCount: p.viewsCount,
        enquiriesCount: p.enquiriesCount,
        featured: p.featured,
      });
    }
    console.log(`✅ Seeded ${INITIAL_PARTNERSHIPS.length} partnerships.`);

    // Events
    for (const e of INITIAL_EVENTS) {
      const organizerId = userMap.get(e.organizer) || userMap.get('usr_organizer_006')!;
      await Event.create({
        organizer: organizerId,
        organizerName: e.organizerName,
        title: e.title,
        slug: e.slug,
        description: e.description,
        eventType: e.eventType,
        startDate: new Date(e.startDate),
        endDate: new Date(e.endDate),
        venue: e.venue,
        city: e.city,
        state: e.state,
        isVirtual: e.isVirtual,
        registrationUrl: e.registrationUrl,
        ticketPrice: e.ticketPrice,
        bannerImage: e.bannerImage,
        participatingBrands: e.participatingBrands,
        status: e.status,
        featured: e.featured,
        viewsCount: e.viewsCount,
      });
    }
    console.log(`✅ Seeded ${INITIAL_EVENTS.length} events.`);

    // Enquiries
    for (const enq of INITIAL_ENQUIRIES) {
      const senderId = userMap.get(enq.sender) || userMap.get('usr_investor_002')!;
      const ownerId = userMap.get(enq.listingOwner) || userMap.get('usr_brand_003')!;
      const listingId = franchiseMap.get(enq.listingId) || new mongoose.Types.ObjectId();

      await Enquiry.create({
        listingId,
        listingType: enq.listingType,
        listingTitle: enq.listingTitle,
        listingOwner: ownerId,
        sender: senderId,
        senderName: enq.senderName,
        senderEmail: enq.senderEmail,
        senderPhone: enq.senderPhone,
        budget: enq.budget,
        preferredLocation: enq.preferredLocation,
        message: enq.message,
        status: enq.status,
        statusHistory: enq.statusHistory.map((sh) => ({
          status: sh.status,
          note: sh.note,
          updatedAt: new Date(sh.updatedAt),
          updatedBy: senderId,
        })),
      });
    }
    console.log(`✅ Seeded ${INITIAL_ENQUIRIES.length} sample enquiries.`);

    // Categories
    const sampleCategories = [
      { name: 'Food & Beverage', slug: 'food-and-beverage', icon: 'UtensilsCrossed', description: 'QSR, cafes, restaurants & cloud kitchens', listingCount: 6 },
      { name: 'Retail & Eyewear', slug: 'retail-and-eyewear', icon: 'Glasses', description: 'Eyewear boutiques, fashion & FMCG retail', listingCount: 4 },
      { name: 'Education & Childcare', slug: 'education-and-childcare', icon: 'GraduationCap', description: 'Pre-schools, K-12 & vocational training', listingCount: 3 },
      { name: 'Beauty & Wellness', slug: 'beauty-and-wellness', icon: 'Sparkles', description: 'Unisex salons, spas & cosmetic clinics', listingCount: 3 },
      { name: 'Technology & Services', slug: 'technology-and-services', icon: 'Laptop', description: 'Digital agencies, SaaS & B2B services', listingCount: 2 },
      { name: 'Healthcare & Biotech', slug: 'healthcare-and-biotech', icon: 'Stethoscope', description: 'Diagnostics, clinics & pharma distribution', listingCount: 2 },
    ];
    for (const cat of sampleCategories) {
      await Category.findOneAndUpdate({ slug: cat.slug }, cat, { upsert: true, new: true });
    }
    console.log(`✅ Seeded ${sampleCategories.length} industry categories.`);

    console.log('✨ All seed data created successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();

