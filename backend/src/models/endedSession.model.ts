import mongoose, { Schema, type Document } from 'mongoose';

/** A login that was logged out before it expired. Only a hash of the token is stored. */
export interface IEndedSession extends Document {
  tokenHash: string;
  expiresAt: Date;
}

const endedSessionSchema = new Schema<IEndedSession>({
  tokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
});

// MongoDB deletes an entry once its token has expired, because the token is refused anyway by then.
endedSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const EndedSessionModel =
  (mongoose.models.EndedSession as mongoose.Model<IEndedSession>) ||
  mongoose.model<IEndedSession>('EndedSession', endedSessionSchema);
