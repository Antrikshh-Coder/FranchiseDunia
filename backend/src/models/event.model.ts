import mongoose, { Schema, type Document } from 'mongoose';

export interface IEvent extends Document {
  organiserUserId: mongoose.Types.ObjectId;
  organizationId: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  format: 'in_person' | 'virtual' | 'hybrid';
  ticketingType: 'free_rsvp' | 'external_paid';
  externalRegistrationUrl?: string | null;
  startAt: Date;
  endAt: Date;
  timezone: string;
  country: string;
  city: string;
  venueName?: string;
  virtualJoinUrl?: string | null;
  capacity?: number | null;
  registeredCount: number;
  status: 'draft' | 'pending_review' | 'published' | 'rejected' | 'cancelled' | 'completed';
  moderationReason?: string | null;
  isSampleSeed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<IEvent>(
  {
    organiserUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    category: { type: String, required: true, trim: true },
    summary: { type: String, required: true },
    description: { type: String, required: true },
    format: { type: String, enum: ['in_person', 'virtual', 'hybrid'], required: true },
    ticketingType: { type: String, enum: ['free_rsvp', 'external_paid'], default: 'free_rsvp' },
    externalRegistrationUrl: { type: String, default: null },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    timezone: { type: String, required: true },
    country: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    venueName: { type: String, trim: true },
    virtualJoinUrl: { type: String, default: null, select: false },
    capacity: { type: Number, min: 1, default: null },
    registeredCount: { type: Number, min: 0, default: 0 },
    status: {
      type: String,
      enum: ['draft', 'pending_review', 'published', 'rejected', 'cancelled', 'completed'],
      default: 'pending_review',
    },
    moderationReason: { type: String, default: null },
    isSampleSeed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

eventSchema.index({ status: 1, startAt: 1, format: 1, country: 1, city: 1 });

export const EventModel = mongoose.models.Event || mongoose.model<IEvent>('Event', eventSchema);
