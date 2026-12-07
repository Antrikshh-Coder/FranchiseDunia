import mongoose, { Schema, type Document } from 'mongoose';

export interface IInvestmentJurisdiction extends Document {
  countryCode: string;
  countryName: string;
  isPublishingEnabled: boolean;
  legalApprovalRef?: string | null;
  approvedByLegalCounsel?: string | null;
  legalCounselEmail?: string | null;
  legalApprovedAt?: Date | null;
  enabledByAdminId?: mongoose.Types.ObjectId | null;
  requiredDisclaimers: string;
}

const investmentJurisdictionSchema = new Schema<IInvestmentJurisdiction>(
  {
    countryCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    countryName: { type: String, required: true, trim: true },
    isPublishingEnabled: { type: Boolean, default: false },
    legalApprovalRef: { type: String, default: null },
    approvedByLegalCounsel: { type: String, default: null },
    legalCounselEmail: { type: String, default: null },
    legalApprovedAt: { type: Date, default: null },
    enabledByAdminId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    requiredDisclaimers: {
      type: String,
      default:
        'Informational preview only. FranchiseDunia is not a registered broker-dealer or investment advisor.',
    },
  },
  { timestamps: true }
);

export const InvestmentJurisdictionModel =
  mongoose.models.InvestmentJurisdiction ||
  mongoose.model<IInvestmentJurisdiction>('InvestmentJurisdiction', investmentJurisdictionSchema);
