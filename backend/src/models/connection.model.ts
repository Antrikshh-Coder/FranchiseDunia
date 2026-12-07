import mongoose, { Schema, type Document } from 'mongoose';

export interface IConnection extends Document {
  senderId: mongoose.Types.ObjectId;
  recipientId: mongoose.Types.ObjectId;
  opportunityId?: mongoose.Types.ObjectId | null;
  senderRoleContext: string;
  introMessage: string;
  statedBudget?: { amountMinor: number; currency: string } | null;
  status: 'pending' | 'accepted' | 'declined' | 'blocked';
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
    confidentialAccessGranted: { type: Boolean, default: false },
    respondedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

connectionSchema.index({ senderId: 1, recipientId: 1, opportunityId: 1 });
connectionSchema.index({ recipientId: 1, status: 1, createdAt: -1 });

export const ConnectionModel =
  mongoose.models.Connection || mongoose.model<IConnection>('Connection', connectionSchema);
