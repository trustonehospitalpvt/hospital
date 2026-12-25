import config from '../config';
import { connectDB } from '../config/database.config';
import { hashPassword } from '../middlewares/auth';
import User, { IUser } from '../modules/Auth/auth.model';
import Tenant, { PLAN_DEFAULTS } from '../modules/Tenant/tenant.model';

export async function ensureDefaultTenant() {
  await connectDB();
  let tenant = await Tenant.findOne({ slug: 'default' });
  if (!tenant) {
    tenant = await Tenant.create({
      slug: 'default',
      nameBn: 'ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)',
      nameEn: 'Trust One Hospital (Pvt.)',
      customDomain: 'trustonehospitalpvt.com',
      plan: 'enterprise',
      status: 'active',
      maxAdmins: PLAN_DEFAULTS.enterprise.maxAdmins,
      maxDoctors: PLAN_DEFAULTS.enterprise.maxDoctors,
      monthlyPrice: PLAN_DEFAULTS.enterprise.monthlyPrice,
      contactEmail: 'trustonehospitalpvt@gmail.com',
      contactPhone: '01895-613801',
      features: PLAN_DEFAULTS.enterprise.features,
      notes: 'Primary default organization',
    });
  }
  return tenant;
}

export async function ensureSuperAdmin(): Promise<IUser | null> {
  await connectDB();
  await ensureDefaultTenant();

  const email = config.admin_email;
  const password = config.admin_password;
  const name = config.admin_name || 'Hospil Super Admin';
  const phone = config.admin_phone || '+8801700000000';

  if (!email || !password) return null;

  let admin = await User.findOne({ email: email.toLowerCase() });

  if (!admin) {
    const hashedPassword = await hashPassword(password);
    admin = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      role: 'super_admin',
      status: 'active',
      tenantId: 'default',
      permissions: [],
      createdBy: 'env-seed',
    });
  } else {
    let dirty = false;
    if (!admin.status) {
      admin.status = 'active';
      dirty = true;
    }
    if (!admin.tenantId) {
      admin.tenantId = 'default';
      dirty = true;
    }
    if (dirty) await admin.save();
  }

  return admin;
}

export const seedSuperAdmin = ensureSuperAdmin;
