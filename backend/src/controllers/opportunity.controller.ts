import type { Request, Response } from 'express';
import { z } from 'zod';
import {
  ConnectionModel,
  InvestmentJurisdictionModel,
  OpportunityModel,
  OrganizationModel,
  SavedOpportunityModel,
} from '../models';
import { AppError } from '../utils/AppError';
import { sendSuccess } from '../utils/apiResponse';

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
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const compareQuerySchema = z.object({
  ids: z.string().trim().min(1),
});

export const createOpportunitySchema = z
  .object({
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
    targetRegions: z.array(z.string().trim()).optional().default([]),
    currency: z.string().trim().length(3).default('USD'),
    financialMinMinor: z.number().int().min(0).default(0),
    financialMaxMinor: z.number().int().min(0).default(0),
    confidentialMode: z.boolean().optional().default(false),
    details: z.record(z.unknown()).optional().default({}),
    highlights: z.array(z.string().trim()).optional().default([]),
  })
  .refine((data) => data.financialMaxMinor === 0 || data.financialMinMinor <= data.financialMaxMinor, {
    message: 'Minimum financial amount cannot exceed maximum.',
    path: ['financialMinMinor'],
  });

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
    const safeRegex = new RegExp(query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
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
      .populate('organizationId', 'name slug verificationStatus headquartersCountry')
      .sort({ 'editorialFeatured.isFeatured': -1, createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    OpportunityModel.countDocuments(filter),
  ]);

  sendSuccess(
    res,
    { items },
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
    .populate('organizationId', 'name slug verificationStatus')
    .lean();

  sendSuccess(res, { items });
}

export async function handleListMyOpportunities(req: Request, res: Response): Promise<void> {
  if (!req.authUser) {
    throw new AppError(401, 'UNAUTHORIZED', 'Authentication required.');
  }

  const items = await OpportunityModel.find({ ownerUserId: req.authUser.id })
    .populate('organizationId', 'name slug verificationStatus')
    .sort({ createdAt: -1 })
    .lean();

  sendSuccess(res, { items });
}

export async function handleGetOpportunityBySlug(req: Request, res: Response): Promise<void> {
  const { slug } = req.params;

  const opportunity = await OpportunityModel.findOne({ slug, status: 'published' })
    .populate('organizationId', 'name slug verificationStatus tagline websiteUrl headquartersCountry')
    .populate('ownerUserId', 'fullName headline country')
    .select('+confidentialDetails.legalEntityName +confidentialDetails.exactAddress +confidentialDetails.diligenceSummary');

  if (!opportunity) {
    throw new AppError(404, 'NOT_FOUND', 'Opportunity not found.');
  }

  let isSaved = false;
  let connectionStatus: string | null = null;
  let confidentialAccessGranted = false;

  const ownerRef = opportunity.ownerUserId as unknown as
    | { _id: { toString(): string } }
    | { toString(): string };
  const ownerId = '_id' in ownerRef ? ownerRef._id.toString() : ownerRef.toString();

  if (req.authUser) {
    if (req.authUser.id === ownerId || req.authUser.roles.includes('admin')) {
      confidentialAccessGranted = true;
    }

    const [saved, conn] = await Promise.all([
      SavedOpportunityModel.findOne({
        userId: req.authUser.id,
        targetType: 'opportunity',
        targetId: opportunity._id,
      }),
      ConnectionModel.findOne({
        senderId: req.authUser.id,
        opportunityId: opportunity._id,
      }),
    ]);

    isSaved = Boolean(saved);
    if (conn) {
      connectionStatus = conn.status;
      if (conn.confidentialAccessGranted) {
        confidentialAccessGranted = true;
      }
    }
  }

  // Strip confidential details unless owner, admin, or granted buyer
  const sanitizedOpportunity = opportunity.toObject() as Record<string, unknown>;
  if (sanitizedOpportunity.confidentialMode && !confidentialAccessGranted) {
    delete sanitizedOpportunity.confidentialDetails;
  }

  sendSuccess(res, {
    opportunity: sanitizedOpportunity,
    viewerState: {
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

  // Investment opportunities remain disabled by default unless admin-enabled jurisdiction exists
  if (body.opportunityType === 'investment') {
    const jurisdiction = await InvestmentJurisdictionModel.findOne({
      $or: [
        { countryCode: body.country.toUpperCase() },
        { countryName: new RegExp(`^${body.country}$`, 'i') },
      ],
      isPublishingEnabled: true,
    });
    if (!jurisdiction) {
      throw new AppError(
        403,
        'JURISDICTION_NOT_ENABLED',
        `Investment publishing is currently disabled in "${body.country}" pending documented legal approval.`
      );
    }
  }

  // Resolve or auto-create organization owned by user
  let org = body.organizationId
    ? await OrganizationModel.findOne({ _id: body.organizationId, ownerUserId: req.authUser.id })
    : await OrganizationModel.findOne({ ownerUserId: req.authUser.id });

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
    currency: body.currency.toUpperCase(),
    financialMinMinor: body.financialMinMinor,
    financialMaxMinor: body.financialMaxMinor,
    confidentialMode: body.confidentialMode,
    details: body.details,
    highlights: body.highlights,
    status: 'published',
    verificationStatus: org.verificationStatus === 'verified' ? 'verified' : 'unverified',
    isSampleSeed: false,
  });

  sendSuccess(res, { opportunity }, 201);
}
