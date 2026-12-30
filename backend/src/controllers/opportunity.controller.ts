import type { Request, Response } from 'express';
import { z } from 'zod';
import {
  ConnectionModel,
  InvestmentJurisdictionModel,
  OpportunityModel,
  OrganizationModel,
  SavedOpportunityModel,
  type IOpportunity,
} from '../models';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';
import { toPublicListing } from '../utils/confidentialListing';

const RESERVED_SLUGS = new Set(['mine', 'compare', 'new', 'me', 'registrations']);

export const listOpportunitiesQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  type: z
    .enum([
      'all',
      'franchise',
      'business_for_sale',
      'joint_venture',
      'strategic_partnership',
      'investment',
    ])
    .optional(),
  country: z.string().trim().max(80).optional(),
  currency: z.string().trim().length(3).optional(),
  minFinancialMinor: z.coerce.number().int().min(0).optional(),
  maxFinancialMinor: z.coerce.number().int().min(0).optional(),
  verifiedOnly: z.enum(['true', 'false']).optional(),
  editorialFeaturedOnly: z.enum(['true', 'false']).optional(),
  sort: z.enum(['newest', 'amount_asc', 'amount_desc']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const compareQuerySchema = z.object({
  ids: z.string().trim().min(1),
});

const currencyCode = z
  .string()
  .trim()
  .regex(/^[A-Za-z]{3}$/, 'Use a three-letter currency code, such as INR.')
  .transform((code) => code.toUpperCase());
const amountMinor = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);

const opportunityFields = z.object({
  organizationId: z.string().trim().optional(),
  opportunityType: z.enum([
    'franchise',
    'business_for_sale',
    'joint_venture',
    'strategic_partnership',
    'investment',
  ]),
  sector: z.string().trim().min(2).max(80),
  title: z.string().trim().min(6).max(140),
  summary: z.string().trim().min(10).max(400),
  description: z.string().trim().min(15).max(8000),
  country: z.string().trim().min(2).max(80),
  city: z.string().trim().min(2).max(80),
  targetRegions: z.array(z.string().trim().max(80)).max(50),
  currency: currencyCode,
  financialMinMinor: amountMinor,
  financialMaxMinor: amountMinor,
  confidentialMode: z.boolean(),
  details: z.record(
    z.string().max(60),
    z.union([
      z.string().trim().max(1000),
      z.number().finite(),
      z.boolean(),
      z.null(),
      z.array(z.string().trim().max(200)).max(20),
    ])
  ),
  highlights: z.array(z.string().trim().max(200)).max(20),
});

const INVALID_RANGE_MESSAGE = 'Minimum financial amount cannot exceed maximum.';

function isValidRange(minMinor: number, maxMinor: number): boolean {
  return maxMinor === 0 || minMinor <= maxMinor;
}

export const createOpportunitySchema = opportunityFields
  .extend({
    targetRegions: opportunityFields.shape.targetRegions.default([]),
    currency: opportunityFields.shape.currency.default('USD'),
    financialMinMinor: opportunityFields.shape.financialMinMinor.default(0),
    financialMaxMinor: opportunityFields.shape.financialMaxMinor.default(0),
    confidentialMode: opportunityFields.shape.confidentialMode.default(false),
    details: opportunityFields.shape.details.default({}),
    highlights: opportunityFields.shape.highlights.default([]),
  })
  .refine((data) => isValidRange(data.financialMinMinor, data.financialMaxMinor), {
    message: INVALID_RANGE_MESSAGE,
    path: ['financialMinMinor'],
  });

/** Built from the fields without defaults, so a field that is not sent keeps its saved value. */
export const updateOpportunitySchema = opportunityFields
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: 'Send at least one field to change.' });

export const updateOpportunityStatusSchema = z.object({
  status: z.enum(['paused', 'published', 'archived']),
});

/** Only an approved listing can reach "paused", so an owner can never publish an unapproved one. */
const OWNER_STATUS_CHANGES: Record<IOpportunity['status'], Array<IOpportunity['status']>> = {
  published: ['paused', 'archived'],
  paused: ['published', 'archived'],
  draft: ['archived'],
  pending_review: ['archived'],
  rejected: ['archived'],
  archived: [],
};

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Investment listings stay disabled until an admin has enabled the country. */
async function assertInvestmentAllowed(country: string): Promise<void> {
  const jurisdiction = await InvestmentJurisdictionModel.findOne({
    $or: [
      { countryCode: country.toUpperCase() },
      { countryName: new RegExp(`^${escapeRegex(country)}$`, 'i') },
    ],
    isPublishingEnabled: true,
  });
  if (!jurisdiction) {
    throw new AppError(
      403,
      'JURISDICTION_NOT_ENABLED',
      `Investment publishing is currently disabled in "${country}" pending documented legal approval.`
    );
  }
}

async function findOwnListing(id: string, userId: string) {
  const listing = await OpportunityModel.findById(id);
  if (!listing) {
    throw new AppError(404, 'NOT_FOUND', 'Opportunity not found.');
  }
  if (listing.ownerUserId.toString() !== userId) {
    throw new AppError(403, 'NOT_OWNER', 'Only the owner can change this listing.');
  }
  return listing;
}

/** Each order ends with _id, so that equal records cannot repeat or go missing between pages. */
const LIST_ORDER: Record<string, Record<string, 1 | -1>> = {
  default: { 'editorialFeatured.isFeatured': -1, createdAt: -1, _id: -1 },
  newest: { createdAt: -1, _id: -1 },
  amount_asc: { financialMinMinor: 1, _id: 1 },
  amount_desc: { financialMaxMinor: -1, _id: -1 },
};

export async function handleListOpportunities(req: Request, res: Response): Promise<void> {
  const query = req.query as unknown as z.infer<typeof listOpportunitiesQuerySchema>;

  if (
    (query.minFinancialMinor !== undefined || query.maxFinancialMinor !== undefined) &&
    !query.currency
  ) {
    throw new AppError(
      400,
      'CURRENCY_REQUIRED_FOR_RANGE',
      'An explicit ISO 4217 currency code is required when filtering by financial range.'
    );
  }

  if ((query.sort === 'amount_asc' || query.sort === 'amount_desc') && !query.currency) {
    throw new AppError(
      400,
      'CURRENCY_REQUIRED_FOR_RANGE',
      'An explicit ISO 4217 currency code is required when sorting by amount.'
    );
  }

  const filter: Record<string, unknown> = { status: 'published' };

  if (query.type && query.type !== 'all') {
    filter.opportunityType = query.type;
  }
  if (query.country && query.country !== 'All Countries') {
    filter.$or = [{ country: query.country }, { targetRegions: query.country }];
  }
  if (query.currency) {
    filter.currency = query.currency.toUpperCase();
  }
  if (query.minFinancialMinor !== undefined) {
    filter.financialMaxMinor = { $gte: query.minFinancialMinor };
  }
  if (query.maxFinancialMinor !== undefined) {
    filter.financialMinMinor = { $lte: query.maxFinancialMinor };
  }
  if (query.verifiedOnly === 'true') {
    filter.verificationStatus = 'verified';
  }
  if (query.editorialFeaturedOnly === 'true') {
    filter['editorialFeatured.isFeatured'] = true;
  }
  if (query.q && query.q.length > 0) {
    const safeRegex = new RegExp(escapeRegex(query.q), 'i');
    const keywordMatch = [
      { title: safeRegex },
      { summary: safeRegex },
      { sector: safeRegex },
      { city: safeRegex },
      { country: safeRegex },
    ];
    if (filter.$or) {
      filter.$and = [{ $or: filter.$or as unknown[] }, { $or: keywordMatch }];
      delete filter.$or;
    } else {
      filter.$or = keywordMatch;
    }
  }

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    OpportunityModel.find(filter)
      .populate('organizationId', 'name slug logoUrl verificationStatus headquartersCountry')
      .sort(LIST_ORDER[query.sort ?? 'default'])
      .skip(skip)
      .limit(query.limit)
      .lean(),
    OpportunityModel.countDocuments(filter),
  ]);

  sendSuccess(
    res,
    { items: items.map(toPublicListing) },
    200,
    {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    }
  );
}

export async function handleCompareOpportunities(req: Request, res: Response): Promise<void> {
  const { ids } = req.query as z.infer<typeof compareQuerySchema>;
  const idList = ids
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (idList.length === 0 || idList.length > 4) {
    throw new AppError(
      400,
      'MAX_4_ITEMS_EXCEEDED',
      'Specify between 1 and 4 opportunity IDs to compare.'
    );
  }

  const items = await OpportunityModel.find({
    _id: { $in: idList },
    status: 'published',
  })
    .populate('organizationId', 'name slug logoUrl verificationStatus')
    .lean();

  sendSuccess(res, { items: items.map(toPublicListing) });
}

export async function handleListMyOpportunities(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.');
  }

  const items = await OpportunityModel.find({ ownerUserId: req.authUser.id })
    .populate('organizationId', 'name slug logoUrl verificationStatus')
    .sort({ createdAt: -1 })
    .lean();

  sendSuccess(res, {
    items: items.map((item) => ({
      ...item,
      // The dashboard shows "Edit and resubmit" next to a reason, so hide it once resubmitted.
      moderationReason: item.status === 'pending_review' ? null : (item.moderationReason ?? null),
    })),
  });
}

export async function handleGetOpportunityBySlug(req: Request, res: Response): Promise<void> {
  const { slug } = req.params;

  const opportunity = await OpportunityModel.findOne({ slug, status: 'published' })
    .populate('organizationId', 'name slug logoUrl verificationStatus tagline websiteUrl headquartersCountry')
    .populate('ownerUserId', 'fullName headline country')
    .select('+confidentialDetails.legalEntityName +confidentialDetails.exactAddress +confidentialDetails.diligenceSummary');

  if (!opportunity) {
    throw new AppError(404, 'NOT_FOUND', 'Opportunity not found.');
  }

  const isOwner = req.authUser?.id === opportunity.ownerUserId?._id?.toString();
  let isSaved = false;
  let connectionStatus: string | null = null;
  let confidentialAccessGranted = false;

  if (req.authUser) {
    if (isOwner || req.authUser.roles.includes('admin')) {
      confidentialAccessGranted = true;
    }

    const [saved, connections] = await Promise.all([
      SavedOpportunityModel.findOne({
        userId: req.authUser.id,
        targetType: 'opportunity',
        targetId: opportunity._id,
      }),
      ConnectionModel.find({
        senderId: req.authUser.id,
        opportunityId: opportunity._id,
      }).sort({ createdAt: -1 }),
    ]);

    isSaved = Boolean(saved);
    connectionStatus = connections[0]?.status ?? null;
    if (connections.some((conn) => conn.confidentialAccessGranted)) {
      confidentialAccessGranted = true;
    }
  }

  // Hide confidential details unless owner, admin, or granted buyer
  const listing = opportunity.toObject() as Record<string, unknown>;
  const sanitizedOpportunity = confidentialAccessGranted ? listing : toPublicListing(listing);

  sendSuccess(res, {
    opportunity: sanitizedOpportunity,
    viewerState: {
      isOwner,
      isSaved,
      connectionStatus,
      confidentialAccessGranted,
    },
  });
}

export async function handleCreateOpportunity(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const body = req.body as z.infer<typeof createOpportunitySchema>;

  if (body.opportunityType === 'investment') {
    await assertInvestmentAllowed(body.country);
  }

  // Resolve or auto-create organization owned by user
  let org = body.organizationId
    ? await OrganizationModel.findOne({ _id: body.organizationId, ownerUserId: req.authUser.id })
    : await OrganizationModel.findOne({ ownerUserId: req.authUser.id });

  if (!org && body.organizationId) {
    throw new AppError(403, 'NOT_OWNER', 'Organization not found or not owned by you.');
  }
  if (!org) {
    const orgBaseSlug = req.authUser.fullName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    org = await OrganizationModel.create({
      ownerUserId: req.authUser.id,
      name: `${req.authUser.fullName} Enterprises`,
      slug: `${orgBaseSlug || 'org'}-${Date.now().toString(36)}`,
      entityType: body.opportunityType === 'franchise' ? 'franchise_brand' : 'company',
      headquartersCountry: body.country,
      headquartersCity: body.city,
      verificationStatus: 'unverified',
    });
  }

  const baseSlug = body.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 72);

  const safeSlug = RESERVED_SLUGS.has(baseSlug)
    ? `${baseSlug}-listing-${Date.now().toString(36)}`
    : `${baseSlug}-${Date.now().toString(36)}`;

  const opportunity = await OpportunityModel.create({
    organizationId: org._id,
    ownerUserId: req.authUser.id,
    opportunityType: body.opportunityType,
    sector: body.sector,
    title: body.title,
    slug: safeSlug,
    summary: body.summary,
    description: body.description,
    country: body.country,
    city: body.city,
    targetRegions: body.targetRegions.length > 0 ? body.targetRegions : [body.country],
    currency: body.currency,
    financialMinMinor: body.financialMinMinor,
    financialMaxMinor: body.financialMaxMinor,
    confidentialMode: body.confidentialMode,
    details: body.details,
    highlights: body.highlights,
    status: 'pending_review',
    verificationStatus: org.verificationStatus === 'verified' ? 'verified' : 'unverified',
    isSampleSeed: false,
  });

  sendSuccess(res, { opportunity }, 201);
}

export async function handleUpdateOpportunity(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const body = req.body as z.infer<typeof updateOpportunitySchema>;
  const listing = await findOwnListing(String(req.params.id), req.authUser.id);
  if (listing.status === 'archived') {
    throw new AppError(409, 'LISTING_ARCHIVED', 'An archived listing cannot be edited.');
  }

  const { organizationId, ...fields } = body;
  listing.set(fields);

  if (!isValidRange(listing.financialMinMinor, listing.financialMaxMinor)) {
    throw new AppError(400, 'VALIDATION_ERROR', INVALID_RANGE_MESSAGE, [
      { field: 'financialMinMinor', issue: INVALID_RANGE_MESSAGE },
    ]);
  }
  if (listing.opportunityType === 'investment') {
    await assertInvestmentAllowed(listing.country);
  }
  if (listing.targetRegions.length === 0) {
    listing.targetRegions = [listing.country];
  }
  if (organizationId && organizationId !== listing.organizationId.toString()) {
    const org = await OrganizationModel.findOne({
      _id: organizationId,
      ownerUserId: req.authUser.id,
    });
    if (!org) {
      throw new AppError(403, 'NOT_OWNER', 'Organization not found or not owned by you.');
    }
    listing.organizationId = org._id;
    listing.verificationStatus = org.verificationStatus === 'verified' ? 'verified' : 'unverified';
  }

  // An approved listing goes back to the queue, so its text cannot change after approval.
  listing.status = 'pending_review';
  // Always write the status, or an approval at this same moment would publish the new text.
  listing.markModified('status');
  await listing.save();

  sendSuccess(res, { opportunity: listing });
}

export async function handleUpdateOpportunityStatus(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication is required.');
  }
  const { status: nextStatus } = req.body as z.infer<typeof updateOpportunityStatusSchema>;
  const listing = await findOwnListing(String(req.params.id), req.authUser.id);
  const currentStatus = listing.status as IOpportunity['status'];

  // The status is part of the filter, so an admin decision made at the same moment is not lost.
  const updated = OWNER_STATUS_CHANGES[currentStatus].includes(nextStatus)
    ? await OpportunityModel.findOneAndUpdate(
        { _id: listing._id, status: currentStatus },
        { $set: { status: nextStatus } },
        { new: true }
      )
    : null;
  if (!updated) {
    throw new AppError(
      409,
      'INVALID_STATUS_CHANGE',
      `This listing cannot change from "${currentStatus}" to "${nextStatus}".`
    );
  }

  sendSuccess(res, {
    opportunity: { _id: updated._id, slug: updated.slug, status: updated.status },
  });
}
