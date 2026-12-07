import mongoose, { Schema, type Document } from 'mongoose';

export interface IEventRegistration extends Document {
  eventId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  status: 'confirmed' | 'cancelled';
  passCode: string;
  shareProfileWithOrganiser: boolean;
  attendeeNotes?: string;
  registeredAt: Date;
}

const eventRegistrationSchema = new Schema<IEventRegistration>(
  {
    eventId: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
    passCode: { type: String, required: true, unique: true },
    shareProfileWithOrganiser: { type: Boolean, default: false },
    attendeeNotes: { type: String, trim: true },
    registeredAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

eventRegistrationSchema.index({ eventId: 1, userId: 1 }, { unique: true });

export const EventRegistrationModel =
  mongoose.models.EventRegistration ||
  mongoose.model<IEventRegistration>('EventRegistration', eventRegistrationSchema);
