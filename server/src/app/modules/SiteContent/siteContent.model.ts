import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISiteContent extends Document {
  tenantId: string;
  content: Record<string, unknown>;
  updatedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SiteContentSchema = new Schema<ISiteContent>(
  {
    tenantId: {
      type: String,
      required: true,
      unique: true,
      default: 'default',
      trim: true,
      index: true,
    },
    content: {
      type: Schema.Types.Mixed,
      default: {},
    },
    updatedBy: { type: String, default: 'system' },
  },
  { timestamps: true }
);

const SiteContent: Model<ISiteContent> =
  (mongoose.models.HospilSiteContent as Model<ISiteContent> | undefined) ||
  mongoose.model<ISiteContent>('HospilSiteContent', SiteContentSchema);

export default SiteContent;
