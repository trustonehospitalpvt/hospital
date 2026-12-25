import mongoose, { Schema, Document, Model } from 'mongoose';

export type UserRole = 'super_admin' | 'admin' | 'staff';
export type UserStatus = 'active' | 'suspended';

export const ADMIN_PERMISSIONS = [
  'pages',
  'daily-list',
  'notices',
  'hero-slides',
  'social',
  'doctors',
  'services',
  'appointments',
  'blog',
  'messages',
  'media',
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  tenantId: string;
  permissions: string[];
  notes?: string;
  createdBy?: string;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    phone: { type: String, trim: true, default: '' },
    role: {
      type: String,
      enum: ['super_admin', 'admin', 'staff'],
      default: 'admin',
    },
    status: {
      type: String,
      enum: ['active', 'suspended'],
      default: 'active',
    },
    tenantId: {
      type: String,
      default: 'default',
      trim: true,
      index: true,
    },
    permissions: {
      type: [String],
      default: [],
    },
    notes: { type: String, default: '', trim: true },
    createdBy: { type: String, default: 'system' },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

const User: Model<IUser> =
  mongoose.models.HospilUser || mongoose.model<IUser>('HospilUser', UserSchema);

export default User;
