import mongoose, { Schema, type Document } from 'mongoose';

export interface IVerificationRequest extends Document {
  targetType: 'organization' | 'opportunity';
  targetId: mongoose.Types.ObjectId;
  submittedByUserId: mongoose.Types.ObjectId;
  legalEntityName: string;
  registrationNumber: string;
  jurisdictionCountry: string;
  officialWebsite: string;
  supportingNotes?: string;
  status: 'pending' | 'verified' | 'rejected' | 'resubmission_required' | 'revoked';
  reviewedByAdminId?: mongoose.Types.ObjectId | null;
  reviewNotes?: string | null;
  rejectionReason?: string | null;
  reviewedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const verificationRequestSchema = new Schema<IVerificationRequest>(
  {
    targetType: { type: String, enum: ['organization', 'opportunity'], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    submittedByUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    legalEntityName: { type: String, required: true, trim: true },
    registrationNumber: { type: String, required: true, trim: true },
    jurisdictionCountry: { type: String, required: true, trim: true },
    officialWebsite: { type: String, required: true, trim: true },
    supportingNotes: { type: String, trim: true },
    status: {
      type: String,
      enum: ['pending', 'verified', 'rejected', 'resubmission_required', 'revoked'],
      default: 'pending',
    },
    reviewedByAdminId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    reviewNotes: { type: String, default: null },
    rejectionReason: { type: String, default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

verificationRequestSchema.index({ status: 1, createdAt: 1 });
verificationRequestSchema.index({ targetType: 1, targetId: 1 });

export const VerificationRequestModel =
  mongoose.models.VerificationRequest ||
  mongoose.model<IVerificationRequest>('VerificationRequest', verificationRequestSchema);
