import mongoose, { Schema, Document } from 'mongoose';

export type UserRole = 'investor' | 'franchise_brand' | 'business_seller' | 'entrepreneur' | 'event_organizer' | 'admin';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
  roles: UserRole[];
  avatar?: string;
  isEmailVerified: boolean;
  status: 'active' | 'suspended';
  verificationStatus: 'unverified' | 'pending' | 'verified';
  profile?: {
    bio?: string;
    companyName?: string;
    city?: string;
    state?: string;
    investorBudgetMin?: number;
    investorBudgetMax?: number;
    preferredIndustries?: string[];
    preferredLocations?: string[];
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    phone: { type: String, trim: true },
    roles: {
      type: [String],
      enum: ['investor', 'franchise_brand', 'business_seller', 'entrepreneur', 'event_organizer', 'admin'],
      default: ['investor'],
    },
    avatar: { type: String },
    isEmailVerified: { type: Boolean, default: true },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    verificationStatus: { type: String, enum: ['unverified', 'pending', 'verified'], default: 'unverified' },
    profile: {
      bio: { type: String },
      companyName: { type: String },
      city: { type: String },
      state: { type: String },
      investorBudgetMin: { type: Number },
      investorBudgetMax: { type: Number },
      preferredIndustries: [{ type: String }],
      preferredLocations: [{ type: String }],
    },
  },
  { timestamps: true }
);

UserSchema.index({ roles: 1 });
UserSchema.index({ status: 1 });

export const User = mongoose.model<IUser>('User', UserSchema);

