import mongoose, { Schema, type Document } from 'mongoose';

export interface IOrganization extends Document {
  ownerUserId: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  entityType: 'franchise_brand' | 'company' | 'investment_firm' | 'event_organiser';
  tagline?: string;
  description?: string;
  headquartersCountry: string;
  headquartersCity?: string;
  websiteUrl?: string;
  logoUrl?: string | null;
  foundedYear?: number;
  verificationStatus:
    | 'unverified'
    | 'pending'
    | 'verified'
    | 'rejected'
    | 'resubmission_required'
    | 'revoked';
  status: 'active' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
}

const organizationSchema = new Schema<IOrganization>(
  {
    ownerUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    entityType: {
      type: String,
      enum: ['franchise_brand', 'company', 'investment_firm', 'event_organiser'],
      required: true,
    },
    tagline: { type: String, trim: true },
    description: { type: String },
    headquartersCountry: { type: String, required: true, trim: true },
    headquartersCity: { type: String, trim: true },
    websiteUrl: { type: String, trim: true },
    logoUrl: { type: String, default: null },
    foundedYear: { type: Number },
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'verified', 'rejected', 'resubmission_required', 'revoked'],
      default: 'unverified',
    },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
  },
  { timestamps: true }
);

organizationSchema.index({ verificationStatus: 1, status: 1 });

export const OrganizationModel =
  mongoose.models.Organization || mongoose.model<IOrganization>('Organization', organizationSchema);
