import mongoose, { Schema, type Document } from 'mongoose';

export type PersistedRole =
  | 'registered_user'
  | 'investor'
  | 'entrepreneur'
  | 'franchise_brand'
  | 'business_owner'
  | 'event_organiser'
  | 'admin';

export interface IUser extends Document {
  email: string;
  passwordHash: string;
  fullName: string;
  headline?: string;
  country?: string;
  bio?: string;
  roles: PersistedRole[];
  emailVerified: boolean;
  acceptedTermsAt: Date;
  acceptedTermsVersion: string;
  acceptedPrivacyVersion: string;
  accountStatus: 'active' | 'suspended' | 'deleted';
  onboardingCompleted: boolean;
  activePlanCode: string;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    fullName: { type: String, required: true, trim: true },
    headline: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: '' },
    bio: { type: String, trim: true, default: '' },
    roles: {
      type: [String],
      enum: [
        'registered_user',
        'investor',
        'entrepreneur',
        'franchise_brand',
        'business_owner',
        'event_organiser',
        'admin',
      ],
      default: ['registered_user'],
      required: true,
    },
    emailVerified: { type: Boolean, default: true },
    acceptedTermsAt: { type: Date, required: true },
    acceptedTermsVersion: { type: String, required: true },
    acceptedPrivacyVersion: { type: String, required: true },
    accountStatus: {
      type: String,
      enum: ['active', 'suspended', 'deleted'],
      default: 'active',
    },
    onboardingCompleted: { type: Boolean, default: false },
    activePlanCode: { type: String, default: 'free' },
  },
  { timestamps: true }
);

userSchema.index({ roles: 1, accountStatus: 1 });

export const UserModel = mongoose.models.User || mongoose.model<IUser>('User', userSchema);
