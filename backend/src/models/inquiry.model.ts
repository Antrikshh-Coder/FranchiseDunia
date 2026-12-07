import mongoose, { Schema, type Document } from 'mongoose';

export type InquiryType =
  | 'partnership'
  | 'brand_onboarding'
  | 'investor_relations'
  | 'event_organiser'
  | 'general';

export interface IInquiry extends Document {
  referenceCode: string;
  userId?: mongoose.Types.ObjectId | null;
  fullName: string;
  email: string;
  organizationName?: string;
  country: string;
  inquiryType: InquiryType;
  message: string;
  status: 'received' | 'in_review' | 'resolved';
  createdAt: Date;
  updatedAt: Date;
}

const inquirySchema = new Schema<IInquiry>(
  {
    referenceCode: { type: String, required: true, unique: true, trim: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    organizationName: { type: String, default: '', trim: true },
    country: { type: String, required: true, trim: true },
    inquiryType: {
      type: String,
      enum: ['partnership', 'brand_onboarding', 'investor_relations', 'event_organiser', 'general'],
      default: 'general',
    },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['received', 'in_review', 'resolved'],
      default: 'received',
    },
  },
  { timestamps: true }
);

inquirySchema.index({ createdAt: -1 });

export const InquiryModel =
  mongoose.models.Inquiry || mongoose.model<IInquiry>('Inquiry', inquirySchema);
