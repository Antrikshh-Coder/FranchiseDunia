import mongoose, { Schema, Document } from 'mongoose';

export interface IPartnershipListing extends Document {
  owner: mongoose.Types.ObjectId;
  title: string;
  partnershipType: 'Joint Venture' | 'Strategic Partnership' | 'Equity Partner' | 'Distribution Partner';
  industry: string;
  location: {
    city: string;
    state: string;
  };
  requiredContribution: string;
  capitalRequired: number;
  offeringDescription: string;
  objectives: string;
  targetPartnerProfile: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'published';
  rejectionReason?: string;
  viewsCount: number;
  enquiriesCount: number;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PartnershipListingSchema = new Schema<IPartnershipListing>(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    partnershipType: {
      type: String,
      enum: ['Joint Venture', 'Strategic Partnership', 'Equity Partner', 'Distribution Partner'],
      required: true,
    },
    industry: { type: String, required: true },
    location: {
      city: { type: String, required: true },
      state: { type: String, required: true },
    },
    requiredContribution: { type: String, required: true },
    capitalRequired: { type: Number, default: 0 },
    offeringDescription: { type: String, required: true },
    objectives: { type: String, required: true },
    targetPartnerProfile: { type: String, required: true },
    status: {
      type: String,
      enum: ['draft', 'pending', 'approved', 'rejected', 'published'],
      default: 'pending',
    },
    rejectionReason: { type: String },
    viewsCount: { type: Number, default: 0 },
    enquiriesCount: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

PartnershipListingSchema.index({ status: 1 });
PartnershipListingSchema.index({ industry: 1 });
PartnershipListingSchema.index({ partnershipType: 1 });
PartnershipListingSchema.index({ owner: 1 });

export const PartnershipListing = mongoose.model<IPartnershipListing>('PartnershipListing', PartnershipListingSchema);

