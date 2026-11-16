import mongoose, { Schema, Document } from 'mongoose';

export type EnquiryStatus = 'New' | 'Contacted' | 'In Discussion' | 'Converted' | 'Closed';

export interface IEnquiry extends Document {
  listingId: mongoose.Types.ObjectId;
  listingType: 'FranchiseListing' | 'BusinessListing' | 'PartnershipListing';
  listingTitle: string;
  listingOwner: mongoose.Types.ObjectId;
  sender: mongoose.Types.ObjectId;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  budget?: number;
  preferredLocation?: string;
  message: string;
  status: EnquiryStatus;
  statusHistory: Array<{
    status: EnquiryStatus;
    note?: string;
    updatedAt: Date;
    updatedBy: mongoose.Types.ObjectId;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const EnquirySchema = new Schema<IEnquiry>(
  {
    listingId: { type: Schema.Types.ObjectId, required: true },
    listingType: {
      type: String,
      enum: ['FranchiseListing', 'BusinessListing', 'PartnershipListing'],
      required: true,
    },
    listingTitle: { type: String, required: true },
    listingOwner: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    senderName: { type: String, required: true },
    senderEmail: { type: String, required: true },
    senderPhone: { type: String, required: true },
    budget: { type: Number },
    preferredLocation: { type: String },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'In Discussion', 'Converted', 'Closed'],
      default: 'New',
    },
    statusHistory: [
      {
        status: { type: String, enum: ['New', 'Contacted', 'In Discussion', 'Converted', 'Closed'] },
        note: { type: String },
        updatedAt: { type: Date, default: Date.now },
        updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      },
    ],
  },
  { timestamps: true }
);

EnquirySchema.index({ listingOwner: 1 });
EnquirySchema.index({ sender: 1 });
EnquirySchema.index({ listingId: 1 });
EnquirySchema.index({ status: 1 });

export const Enquiry = mongoose.model<IEnquiry>('Enquiry', EnquirySchema);

