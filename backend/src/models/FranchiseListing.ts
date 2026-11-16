import mongoose, { Schema, Document } from 'mongoose';

export type ListingStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'changes_requested' | 'published';

export interface IFranchiseListing extends Document {
  brand: mongoose.Types.ObjectId;
  owner: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  industry: string;
  category: string;
  description: string;
  investmentRange: {
    min: number;
    max: number;
    currency: string;
  };
  franchiseFee: number;
  royaltyPercentage: number;
  spaceRequired: {
    minSqft: number;
    maxSqft: number;
  };
  businessModel: 'FOCO' | 'FOFO' | 'FICO'; // Franchise Owned Company Operated, Franchise Owned Franchise Operated, etc.
  availableLocations: string[];
  supportProvided: string[];
  expectedRoiMonths: number;
  status: ListingStatus;
  rejectionReason?: string;
  images: string[];
  documents: Array<{ name: string; url: string }>;
  featured: boolean;
  viewsCount: number;
  enquiriesCount: number;
  verificationScope: string[];
  createdAt: Date;
  updatedAt: Date;
}

const FranchiseListingSchema = new Schema<IFranchiseListing>(
  {
    brand: { type: Schema.Types.ObjectId, ref: 'Brand', required: true },
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    industry: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    investmentRange: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
      currency: { type: String, default: 'INR' },
    },
    franchiseFee: { type: Number, default: 0 },
    royaltyPercentage: { type: Number, default: 0 },
    spaceRequired: {
      minSqft: { type: Number, default: 200 },
      maxSqft: { type: Number, default: 1000 },
    },
    businessModel: { type: String, enum: ['FOCO', 'FOFO', 'FICO'], default: 'FOFO' },
    availableLocations: [{ type: String }],
    supportProvided: [{ type: String }],
    expectedRoiMonths: { type: Number, default: 18 },
    status: {
      type: String,
      enum: ['draft', 'pending', 'approved', 'rejected', 'changes_requested', 'published'],
      default: 'pending',
    },
    rejectionReason: { type: String },
    images: [{ type: String }],
    documents: [{ name: { type: String }, url: { type: String } }],
    featured: { type: Boolean, default: false },
    viewsCount: { type: Number, default: 0 },
    enquiriesCount: { type: Number, default: 0 },
    verificationScope: [{ type: String }],
  },
  { timestamps: true }
);

FranchiseListingSchema.index({ status: 1 });
FranchiseListingSchema.index({ industry: 1 });
FranchiseListingSchema.index({ 'investmentRange.min': 1, 'investmentRange.max': 1 });
FranchiseListingSchema.index({ featured: 1 });
FranchiseListingSchema.index({ owner: 1 });
FranchiseListingSchema.index({ brand: 1 });

export const FranchiseListing = mongoose.model<IFranchiseListing>('FranchiseListing', FranchiseListingSchema);

