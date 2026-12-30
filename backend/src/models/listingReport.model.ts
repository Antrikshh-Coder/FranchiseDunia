import mongoose, { Schema, type Document } from 'mongoose';

export const REPORT_REASONS = ['misleading', 'fraud', 'duplicate', 'inappropriate', 'other'] as const;

export interface IListingReport extends Document {
  opportunityId: mongoose.Types.ObjectId;
  reporterUserId: mongoose.Types.ObjectId;
  reason: (typeof REPORT_REASONS)[number];
  details: string;
  status: 'open' | 'resolved';
  resolutionNote?: string | null;
  resolvedByAdminId?: mongoose.Types.ObjectId | null;
  resolvedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const listingReportSchema = new Schema<IListingReport>(
  {
    opportunityId: { type: Schema.Types.ObjectId, ref: 'Opportunity', required: true },
    reporterUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, enum: REPORT_REASONS, required: true },
    details: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['open', 'resolved'], default: 'open' },
    resolutionNote: { type: String, default: null },
    resolvedByAdminId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

listingReportSchema.index({ status: 1, createdAt: 1 });
// One open report per person and listing. A new one is allowed once the last is resolved.
listingReportSchema.index(
  { opportunityId: 1, reporterUserId: 1 },
  { unique: true, partialFilterExpression: { status: 'open' } }
);

export const ListingReportModel =
  mongoose.models.ListingReport ||
  mongoose.model<IListingReport>('ListingReport', listingReportSchema);
