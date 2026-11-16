import mongoose, { Schema, Document } from 'mongoose';

export interface IEvent extends Document {
  organizer: mongoose.Types.ObjectId;
  organizerName: string;
  title: string;
  slug: string;
  description: string;
  eventType: 'Exhibition' | 'Conference' | 'Summit' | 'Webinar' | 'Networking';
  startDate: Date;
  endDate: Date;
  venue: string;
  city: string;
  state: string;
  isVirtual: boolean;
  registrationUrl: string;
  ticketPrice: {
    isFree: boolean;
    amount: number;
    currency: string;
  };
  bannerImage: string;
  participatingBrands: string[];
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'published';
  featured: boolean;
  viewsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
  {
    organizer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    organizerName: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    eventType: {
      type: String,
      enum: ['Exhibition', 'Conference', 'Summit', 'Webinar', 'Networking'],
      default: 'Exhibition',
    },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    venue: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    isVirtual: { type: Boolean, default: false },
    registrationUrl: { type: String, required: true },
    ticketPrice: {
      isFree: { type: Boolean, default: true },
      amount: { type: Number, default: 0 },
      currency: { type: String, default: 'INR' },
    },
    bannerImage: { type: String, default: '' },
    participatingBrands: [{ type: String }],
    status: {
      type: String,
      enum: ['draft', 'pending', 'approved', 'rejected', 'published'],
      default: 'pending',
    },
    featured: { type: Boolean, default: false },
    viewsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

EventSchema.index({ status: 1 });
EventSchema.index({ city: 1 });
EventSchema.index({ startDate: 1 });
EventSchema.index({ featured: 1 });

export const Event = mongoose.model<IEvent>('Event', EventSchema);

