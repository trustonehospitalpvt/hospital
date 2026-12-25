import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAuditLog extends Document {
  actorEmail: string;
  actorName: string;
  actorRole: string;
  action: string;
  targetType: 'admin' | 'tenant' | 'site-content' | 'system';
  targetId: string;
  targetLabel: string;
  tenantId: string;
  details: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    actorEmail: { type: String, required: true, trim: true },
    actorName: { type: String, default: '', trim: true },
    actorRole: { type: String, default: 'admin', trim: true },
    action: { type: String, required: true, trim: true },
    targetType: {
      type: String,
      enum: ['admin', 'tenant', 'site-content', 'system'],
      default: 'system',
    },
    targetId: { type: String, default: '' },
    targetLabel: { type: String, default: '' },
    tenantId: { type: String, default: 'default', index: true },
    details: { type: String, default: '' },
  },
  { timestamps: true }
);

const AuditLog: Model<IAuditLog> =
  (mongoose.models.HospilAuditLog as Model<IAuditLog> | undefined) ||
  mongoose.model<IAuditLog>('HospilAuditLog', AuditLogSchema);

export default AuditLog;

export async function recordAuditLog(params: {
  actor?: { email: string; name?: string; role?: string };
  action: string;
  targetType: IAuditLog['targetType'];
  targetId?: string;
  targetLabel?: string;
  tenantId?: string;
  details?: string;
}): Promise<void> {
  try {
    await AuditLog.create({
      actorEmail: params.actor?.email || 'system',
      actorName: params.actor?.name || 'System',
      actorRole: params.actor?.role || 'system',
      action: params.action,
      targetType: params.targetType,
      targetId: params.targetId || '',
      targetLabel: params.targetLabel || '',
      tenantId: params.tenantId || 'default',
      details: params.details || '',
    });
  } catch (err) {
    console.warn('Audit log write failed:', err);
  }
}
