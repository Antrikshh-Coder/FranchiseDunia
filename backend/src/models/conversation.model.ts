import mongoose, { Schema, type Document } from 'mongoose';

export interface IConversation extends Document {
  connectionId: mongoose.Types.ObjectId;
  participantIds: mongoose.Types.ObjectId[];
  opportunityId?: mongoose.Types.ObjectId | null;
  lastMessagePreview: string;
  lastMessageAt: Date;
  isBlocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const conversationSchema = new Schema<IConversation>(
  {
    connectionId: { type: Schema.Types.ObjectId, ref: 'Connection', required: true, unique: true },
    participantIds: [{ type: Schema.Types.ObjectId, ref: 'User', required: true }],
    opportunityId: { type: Schema.Types.ObjectId, ref: 'Opportunity', default: null },
    lastMessagePreview: { type: String, default: '' },
    lastMessageAt: { type: Date, default: Date.now },
    isBlocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

conversationSchema.index({ participantIds: 1, lastMessageAt: -1 });

export const ConversationModel =
  mongoose.models.Conversation ||
  mongoose.model<IConversation>('Conversation', conversationSchema);
