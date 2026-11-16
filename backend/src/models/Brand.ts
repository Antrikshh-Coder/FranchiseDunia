import mongoose, { Schema, Document } from 'mongoose';

export interface IBrand extends Document {
  owner: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  logo: string;
  tagline: string;
  description: string;
  website?: string;
  establishedYear: number;
  headquarters: string;
  registeredCompanyName: string;
  cinOrGst?: string;
  verificationStatus: 'unverified' | 'pending' | 'verified';
  verificationDocuments: Array<{
    docType: string;
    url: string;
    submittedAt: Date;
  }>;
  contactEmail: string;
  contactPhone: string;
  totalOutlets: number;
  featured: boolean;
  industry: string;
  createdAt: Date;
  updatedAt: Date;
}

const BrandSchema = new Schema<IBrand>(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    logo: { type: String, default: '' },
    tagline: { type: String, default: '' },
    description: { type: String, required: true },
    website: { type: String },
    establishedYear: { type: Number, required: true },
    headquarters: { type: String, required: true },
    registeredCompanyName: { type: String, required: true },
    cinOrGst: { type: String },
    verificationStatus: { type: String, enum: ['unverified', 'pending', 'verified'], default: 'unverified' },
    verificationDocuments: [
      {
        docType: { type: String },
        url: { type: String },
        submittedAt: { type: Date, default: Date.now },
      },
    ],
    contactEmail: { type: String, required: true },
    contactPhone: { type: String, required: true },
    totalOutlets: { type: Number, default: 1 },
    featured: { type: Boolean, default: false },
    industry: { type: String, required: true },
  },
  { timestamps: true }
);

BrandSchema.index({ owner: 1 });
BrandSchema.index({ verificationStatus: 1 });
BrandSchema.index({ featured: 1 });

export const Brand = mongoose.model<IBrand>('Brand', BrandSchema);

