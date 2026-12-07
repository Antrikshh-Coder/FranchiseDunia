import mongoose, { Schema, type Document } from 'mongoose';

export interface IAdminActivityLog extends Document {
  adminUserId: mongoose.Types.ObjectId;
  action: string;
  targetType: string;
  targetId: mongoose.Types.ObjectId;
  reason?: string | null;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

const adminActivityLogSchema = new Schema<IAdminActivityLog>(
  {
    adminUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    targetType: { type: String, required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    reason: { type: String, default: null },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

adminActivityLogSchema.index({ createdAt: -1 });

export const AdminActivityLogModel =
  mongoose.models.AdminActivityLog ||
  mongoose.model<IAdminActivityLog>('AdminActivityLog', adminActivityLogSchema);
