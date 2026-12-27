import mongoose, { Schema, type Document } from 'mongoose';

/** How far the owner has got with an enquiry. Separate from `status`, which is the request itself. */
export const ENQUIRY_STATUSES = ['new', 'contacted', 'in_discussion', 'converted', 'closed'] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export interface IConnection extends Document {
  senderId: mongoose.Types.ObjectId;
  recipientId: mongoose.Types.ObjectId;
  opportunityId?: mongoose.Types.ObjectId | null;
  senderRoleContext: string;
  introMessage: string;
  statedBudget?: { amountMinor: number; currency: string } | null;
  status: 'pending' | 'accepted' | 'declined' | 'blocked';
  enquiryStatus: EnquiryStatus;
  enquiryStatusHistory: Array<{ status: EnquiryStatus; changedAt: Date }>;
  confidentialAccessGranted: boolean;
  respondedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const connectionSchema = new Schema<IConnection>(
  {
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    recipientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    opportunityId: { type: Schema.Types.ObjectId, ref: 'Opportunity', default: null },
    senderRoleContext: { type: String, required: true, trim: true },
    introMessage: { type: String, required: true, trim: true },
    statedBudget: {
      type: {
        amountMinor: { type: Number, min: 0 },
        currency: { type: String, uppercase: true, trim: true },
      },
      default: null,
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined', 'blocked'],
      default: 'pending',
    },
    enquiryStatus: { type: String, enum: ENQUIRY_STATUSES, default: 'new' },
    enquiryStatusHistory: {
      type: [
        {
          _id: false,
          status: { type: String, enum: ENQUIRY_STATUSES, required: true },
          changedAt: { type: Date, required: true },
        },
      ],
      default: [],
    },
    confidentialAccessGranted: { type: Boolean, default: false },
    respondedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

connectionSchema.index({ senderId: 1, recipientId: 1, opportunityId: 1 });
connectionSchema.index({ recipientId: 1, status: 1, createdAt: -1 });

export const ConnectionModel =
  mongoose.models.Connection || mongoose.model<IConnection>('Connection', connectionSchema);
