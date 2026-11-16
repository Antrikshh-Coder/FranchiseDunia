import mongoose, { Schema, Document } from 'mongoose';

export interface ISavedListing extends Document {
  user: mongoose.Types.ObjectId;
  listingId: mongoose.Types.ObjectId;
  listingType: 'FranchiseListing' | 'BusinessListing' | 'PartnershipListing';
  createdAt: Date;
}

const SavedListingSchema = new Schema<ISavedListing>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    listingId: { type: Schema.Types.ObjectId, required: true },
    listingType: {
      type: String,
      enum: ['FranchiseListing', 'BusinessListing', 'PartnershipListing'],
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

SavedListingSchema.index({ user: 1, listingId: 1 }, { unique: true });

export const SavedListing = mongoose.model<ISavedListing>('SavedListing', SavedListingSchema);

