import mongoose, { Schema, Document, Model } from 'mongoose';

export type TenantPlan = 'starter' | 'professional' | 'enterprise';
export type TenantStatus = 'active' | 'trial' | 'suspended';

export interface ITenantFeatures {
  aiChatbot: boolean;
  smsBooking: boolean;
  socialAutoReply: boolean;
  customBranding: boolean;
  fullCms: boolean;
}

export interface ITenant extends Document {
  slug: string;
  nameBn: string;
  nameEn: string;
  customDomain: string;
  plan: TenantPlan;
  status: TenantStatus;
  maxAdmins: number;
  maxDoctors: number;
  monthlyPrice: number;
  contactEmail: string;
  contactPhone: string;
  expiresAt?: Date;
  features: ITenantFeatures;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export const PLAN_DEFAULTS: Record<
  TenantPlan,
  { maxAdmins: number; maxDoctors: number; monthlyPrice: number; features: ITenantFeatures }
> = {
  starter: {
    maxAdmins: 2,
    maxDoctors: 20,
    monthlyPrice: 1500,
    features: {
      aiChatbot: false,
      smsBooking: true,
      socialAutoReply: false,
      customBranding: true,
      fullCms: true,
    },
  },
  professional: {
    maxAdmins: 5,
    maxDoctors: 100,
    monthlyPrice: 3500,
    features: {
      aiChatbot: true,
      smsBooking: true,
      socialAutoReply: true,
      customBranding: true,
      fullCms: true,
    },
  },
  enterprise: {
    maxAdmins: 50,
    maxDoctors: 1000,
    monthlyPrice: 8000,
    features: {
      aiChatbot: true,
      smsBooking: true,
      socialAutoReply: true,
      customBranding: true,
      fullCms: true,
    },
  },
};

const TenantSchema = new Schema<ITenant>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    nameBn: { type: String, required: true, trim: true },
    nameEn: { type: String, required: true, trim: true },
    customDomain: { type: String, default: '', trim: true },
    plan: {
      type: String,
      enum: ['starter', 'professional', 'enterprise'],
      default: 'enterprise',
    },
    status: {
      type: String,
      enum: ['active', 'trial', 'suspended'],
      default: 'active',
    },
    maxAdmins: { type: Number, default: 50, min: 1 },
    maxDoctors: { type: Number, default: 1000, min: 1 },
    monthlyPrice: { type: Number, default: 0, min: 0 },
    contactEmail: { type: String, default: '', trim: true },
    contactPhone: { type: String, default: '', trim: true },
    expiresAt: { type: Date },
    features: {
      aiChatbot: { type: Boolean, default: true },
      smsBooking: { type: Boolean, default: true },
      socialAutoReply: { type: Boolean, default: true },
      customBranding: { type: Boolean, default: true },
      fullCms: { type: Boolean, default: true },
    },
    notes: { type: String, default: '', trim: true },
  },
  { timestamps: true }
);

const Tenant: Model<ITenant> =
  (mongoose.models.HospilTenant as Model<ITenant> | undefined) ||
  mongoose.model<ITenant>('HospilTenant', TenantSchema);

export default Tenant;
