import mongoose, { Schema, type Document } from 'mongoose';

export type OpportunityType =
  | 'franchise'
  | 'business_for_sale'
  | 'joint_venture'
  | 'strategic_partnership'
  | 'investment';

export interface IOpportunity extends Document {
  organizationId: mongoose.Types.ObjectId;
  ownerUserId: mongoose.Types.ObjectId;
  opportunityType: OpportunityType;
  sector: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  country: string;
  city: string;
  targetRegions: string[];
  currency: string;
  financialMinMinor: number;
  financialMaxMinor: number;
  confidentialMode: boolean;
  confidentialDetails?: {
    legalEntityName?: string;
    exactAddress?: string;
    diligenceSummary?: string;
  };
  details: {
    franchiseFeeMinor?: number;
    royaltyBps?: number;
    liquidCapitalMinMinor?: number;
    unitFormats?: string[];
    supportSummary?: string;
    contractYears?: number;
    yearEstablished?: number;
    employeeRange?: string;
    sellerFinancing?: boolean;
    proposedStructure?: string;
    partnerSought?: string;
    partnershipModel?: string;
    stage?: string;
    instrumentType?: string;
  };
  highlights: string[];
  status: 'draft' | 'pending_review' | 'published' | 'rejected' | 'paused' | 'archived';
  moderationReason?: string | null;
  verificationStatus:
    | 'unverified'
    | 'pending'
    | 'verified'
    | 'rejected'
    | 'resubmission_required'
    | 'revoked';
  editorialFeatured: {
    isFeatured: boolean;
    featuredAt?: Date | null;
    featuredByAdminId?: mongoose.Types.ObjectId | null;
  };
  paidPromotion: {
    isSponsored: boolean;
  };
  isSampleSeed: boolean;
  publishedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const opportunitySchema = new Schema<IOpportunity>(
  {
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    ownerUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    opportunityType: {
      type: String,
      enum: ['franchise', 'business_for_sale', 'joint_venture', 'strategic_partnership', 'investment'],
      required: true,
    },
    sector: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    summary: { type: String, required: true },
    description: { type: String, required: true },
    country: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    targetRegions: { type: [String], default: [] },
    currency: { type: String, required: true, uppercase: true, trim: true, default: 'USD' },
    financialMinMinor: { type: Number, min: 0, default: 0 },
    financialMaxMinor: { type: Number, min: 0, default: 0 },
    confidentialMode: { type: Boolean, default: false },
    confidentialDetails: {
      legalEntityName: { type: String, select: false },
      exactAddress: { type: String, select: false },
      diligenceSummary: { type: String, select: false },
    },
    details: {
      type: Schema.Types.Mixed,
      default: {},
    },
    highlights: { type: [String], default: [] },
    status: {
      type: String,
      enum: ['draft', 'pending_review', 'published', 'rejected', 'paused', 'archived'],
      default: 'pending_review',
    },
    moderationReason: { type: String, default: null },
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'verified', 'rejected', 'resubmission_required', 'revoked'],
      default: 'unverified',
    },
    editorialFeatured: {
      isFeatured: { type: Boolean, default: false },
      featuredAt: { type: Date, default: null },
      featuredByAdminId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    },
    paidPromotion: {
      isSponsored: { type: Boolean, default: false },
    },
    isSampleSeed: { type: Boolean, default: false },
    publishedAt: {
      type: Date,
      default: function (this: IOpportunity) {
        return this.status === 'published' ? new Date() : null;
      },
    },
  },
  { timestamps: true }
);

opportunitySchema.index({ status: 1, opportunityType: 1, country: 1, verificationStatus: 1 });
opportunitySchema.index({ status: 1, currency: 1, financialMinMinor: 1, financialMaxMinor: 1 });
opportunitySchema.index({ title: 'text', summary: 'text', description: 'text', sector: 'text', city: 'text' });

export const OpportunityModel =
  mongoose.models.Opportunity || mongoose.model<IOpportunity>('Opportunity', opportunitySchema);
