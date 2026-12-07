import mongoose, { Schema, type Document } from 'mongoose';

export interface ISavedOpportunity extends Document {
  userId: mongoose.Types.ObjectId;
  targetType: 'opportunity' | 'event';
  targetId: mongoose.Types.ObjectId;
  createdAt: Date;
}

const savedOpportunitySchema = new Schema<ISavedOpportunity>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: { type: String, enum: ['opportunity', 'event'], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
  },
  { timestamps: true }
);

savedOpportunitySchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: true });

export const SavedOpportunityModel =
  mongoose.models.SavedOpportunity ||
  mongoose.model<ISavedOpportunity>('SavedOpportunity', savedOpportunitySchema);
