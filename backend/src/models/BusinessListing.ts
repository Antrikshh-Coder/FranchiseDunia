import mongoose, { Schema, Document } from 'mongoose';

export interface IBusinessListing extends Document {
  owner: mongoose.Types.ObjectId;
  title: string;
  businessName: string;
  isConfidential: boolean;
  confidentialLabel?: string;
  industry: string;
  location: {
    city: string;
    state: string;
  };
  askingPrice: number;
  annualRevenue?: number;
  netProfit?: number;
  inventoryIncluded: boolean;
  businessAgeYears: number;
  reasonForSale: string;
  description: string;
  assetsDescription?: string;
  employeesCount: number;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'published';
  rejectionReason?: string;
  images: string[];
  viewsCount: number;
  enquiriesCount: number;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BusinessListingSchema = new Schema<IBusinessListing>(
  {
    owner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    businessName: { type: String, required: true, trim: true },
    isConfidential: { type: Boolean, default: false },
    confidentialLabel: { type: String, default: 'Established Business' },
    industry: { type: String, required: true },
    location: {
      city: { type: String, required: true },
      state: { type: String, required: true },
    },
    askingPrice: { type: Number, required: true },
    annualRevenue: { type: Number },
    netProfit: { type: Number },
    inventoryIncluded: { type: Boolean, default: true },
    businessAgeYears: { type: Number, default: 3 },
    reasonForSale: { type: String, required: true },
    description: { type: String, required: true },
    assetsDescription: { type: String },
    employeesCount: { type: Number, default: 5 },
    status: {
      type: String,
      enum: ['draft', 'pending', 'approved', 'rejected', 'published'],
      default: 'pending',
    },
    rejectionReason: { type: String },
    images: [{ type: String }],
    viewsCount: { type: Number, default: 0 },
    enquiriesCount: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

BusinessListingSchema.index({ status: 1 });
BusinessListingSchema.index({ industry: 1 });
BusinessListingSchema.index({ askingPrice: 1 });
BusinessListingSchema.index({ 'location.city': 1 });
BusinessListingSchema.index({ owner: 1 });

export const BusinessListing = mongoose.model<IBusinessListing>('BusinessListing', BusinessListingSchema);

