import { Router, Request, Response } from 'express';
import { connectDB } from '../../config/database.config';
import { hashPassword, requireSuperAdmin } from '../../middlewares/auth';
import User, { ADMIN_PERMISSIONS } from '../Auth/auth.model';
import Tenant, { PLAN_DEFAULTS, type TenantPlan } from '../Tenant/tenant.model';
import SiteContent from '../SiteContent/siteContent.model';
import { DEFAULT_SITE_CONTENT } from '../SiteContent/defaultSiteContent';
import AuditLog, { recordAuditLog } from '../AuditLog/auditLog.model';
import Doctor from '../Doctor/doctor.model';
import Service from '../Service/service.model';
import Appointment from '../Appointment/appointment.model';
import BlogPost from '../Blog/blog.model';
import { ensureDefaultTenant } from '../../DB/seedAdmin';

const router = Router();

// Every Super Admin endpoint strictly requires role === 'super_admin'
router.use(requireSuperAdmin);

router.get('/overview', async (_req: Request, res: Response) => {
  try {
    await connectDB();
    await ensureDefaultTenant();

    const [
      tenants,
      users,
      doctorsCount,
      servicesCount,
      appointmentsCount,
      blogsCount,
      recentLogs,
    ] = await Promise.all([
      Tenant.find().sort({ createdAt: 1 }).lean(),
      User.find().select('-password').sort({ createdAt: -1 }).lean(),
      Doctor.countDocuments({ deleted: { $ne: true } }),
      Service.countDocuments(),
      Appointment.countDocuments(),
      BlogPost.countDocuments(),
      AuditLog.find().sort({ createdAt: -1 }).limit(12).lean(),
    ]);

    const activeTenants = tenants.filter((t) => t.status === 'active').length;
    const trialTenants = tenants.filter((t) => t.status === 'trial').length;
    const suspendedTenants = tenants.filter((t) => t.status === 'suspended').length;
    const mrr = tenants
      .filter((t) => t.status === 'active')
      .reduce((sum, t) => sum + (Number(t.monthlyPrice) || 0), 0);

    const planCounts = {
      starter: tenants.filter((t) => t.plan === 'starter').length,
      professional: tenants.filter((t) => t.plan === 'professional').length,
      enterprise: tenants.filter((t) => t.plan === 'enterprise').length,
    };

    res.set('Cache-Control', 'no-store');
    res.json({
      ok: true,
      stats: {
        totalTenants: tenants.length,
        activeTenants,
        trialTenants,
        suspendedTenants,
        mrr,
        totalAdmins: users.length,
        superAdmins: users.filter((u) => u.role === 'super_admin').length,
        admins: users.filter((u) => u.role === 'admin').length,
        staff: users.filter((u) => u.role === 'staff').length,
        activeUsers: users.filter((u) => (u.status || 'active') === 'active').length,
        suspendedUsers: users.filter((u) => u.status === 'suspended').length,
        doctorsCount,
        servicesCount,
        appointmentsCount,
        blogsCount,
        planCounts,
      },
      availablePermissions: ADMIN_PERMISSIONS,
      recentLogs,
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error:
        error instanceof Error ? error.message : 'Failed to load overview',
    });
  }
});

// ======================== ADMIN MANAGEMENT ========================

router.get('/admins', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const filter: Record<string, unknown> = {};
    if (typeof req.query.tenantId === 'string' && req.query.tenantId !== 'all') {
      filter.tenantId = req.query.tenantId;
    }
    if (typeof req.query.role === 'string' && req.query.role !== 'all') {
      filter.role = req.query.role;
    }
    if (typeof req.query.status === 'string' && req.query.status !== 'all') {
      filter.status = req.query.status;
    }

    const admins = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .lean();

    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, admins });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to fetch admins',
    });
  }
});

router.post('/admins', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const body = req.body || {};
    const name = String(body.name || '').trim();
    const email = String(body.email || '').toLowerCase().trim();
    const password = String(body.password || '');
    const phone = String(body.phone || '').trim();
    const role = ['super_admin', 'admin', 'staff'].includes(body.role)
      ? body.role
      : 'admin';
    const status = body.status === 'suspended' ? 'suspended' : 'active';
    const tenantId = String(body.tenantId || 'default').toLowerCase().trim();
    const permissions = Array.isArray(body.permissions)
      ? body.permissions.filter((p: unknown): p is string => typeof p === 'string')
      : [];
    const notes = String(body.notes || '').trim();

    if (!name || !email || password.length < 6) {
      res.status(400).json({
        error: 'Name, valid email, and password (min 6 characters) are required.',
      });
      return;
    }

    const existing = await User.findOne({ email });
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    if (role !== 'super_admin') {
      const tenant = await Tenant.findOne({ slug: tenantId }).lean();
      if (!tenant) {
        res.status(400).json({ error: `Tenant "${tenantId}" does not exist.` });
        return;
      }
      const currentCount = await User.countDocuments({
        tenantId,
        role: { $ne: 'super_admin' },
      });
      if (currentCount >= tenant.maxAdmins) {
        res.status(400).json({
          error: `Tenant "${tenant.nameEn}" has reached its plan limit of ${tenant.maxAdmins} admin/staff accounts.`,
        });
        return;
      }
    }

    const hashedPassword = await hashPassword(password);
    const created = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role,
      status,
      tenantId,
      permissions,
      notes,
      createdBy: req.user?.email || 'super_admin',
    });

    await recordAuditLog({
      actor: req.user,
      action: 'admin.create',
      targetType: 'admin',
      targetId: String(created._id),
      targetLabel: created.email,
      tenantId,
      details: `Created ${role} account (${status}) for tenant "${tenantId}"`,
    });

    const safeAdmin = created.toObject();
    delete (safeAdmin as { password?: string }).password;
    res.status(201).json({ ok: true, admin: safeAdmin });
  } catch (error) {
    res.status(400).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to create admin',
    });
  }
});

router.patch('/admins/:id', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const target = await User.findById(req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Admin account not found.' });
      return;
    }

    const body = req.body || {};
    const isSelf = String(target._id) === req.user?.userId;

    if (body.status === 'suspended' && isSelf) {
      res.status(400).json({ error: 'You cannot suspend your own account.' });
      return;
    }
    if (body.role && body.role !== 'super_admin' && isSelf) {
      res
        .status(400)
        .json({ error: 'You cannot remove your own super_admin role.' });
      return;
    }

    // Protect last active super_admin
    if (
      target.role === 'super_admin' &&
      ((body.role && body.role !== 'super_admin') || body.status === 'suspended')
    ) {
      const otherActiveSupers = await User.countDocuments({
        _id: { $ne: target._id },
        role: 'super_admin',
        status: { $ne: 'suspended' },
      });
      if (otherActiveSupers === 0) {
        res.status(400).json({
          error: 'At least one active Super Admin must remain in the platform.',
        });
        return;
      }
    }

    if (body.name !== undefined) target.name = String(body.name).trim();
    if (body.phone !== undefined) target.phone = String(body.phone).trim();
    if (body.notes !== undefined) target.notes = String(body.notes).trim();
    if (body.role && ['super_admin', 'admin', 'staff'].includes(body.role)) {
      target.role = body.role;
    }
    if (body.status && ['active', 'suspended'].includes(body.status)) {
      target.status = body.status;
    }
    if (typeof body.tenantId === 'string' && body.tenantId.trim()) {
      const slug = body.tenantId.trim().toLowerCase();
      const exists = await Tenant.findOne({ slug }).lean();
      if (!exists) {
        res.status(400).json({ error: `Tenant "${slug}" does not exist.` });
        return;
      }
      target.tenantId = slug;
    }
    if (Array.isArray(body.permissions)) {
      target.permissions = body.permissions.filter(
        (p: unknown): p is string => typeof p === 'string'
      );
    }

    await target.save();

    await recordAuditLog({
      actor: req.user,
      action: 'admin.update',
      targetType: 'admin',
      targetId: String(target._id),
      targetLabel: target.email,
      tenantId: target.tenantId,
      details: `Updated role=${target.role}, status=${target.status}, tenant=${target.tenantId}`,
    });

    const safeAdmin = target.toObject();
    delete (safeAdmin as { password?: string }).password;
    res.json({ ok: true, admin: safeAdmin });
  } catch (error) {
    res.status(400).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to update admin',
    });
  }
});

router.patch('/admins/:id/password', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const password = String(req.body?.password || '');
    if (password.length < 6) {
      res
        .status(400)
        .json({ error: 'New password must be at least 6 characters.' });
      return;
    }
    const target = await User.findById(req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Admin account not found.' });
      return;
    }

    target.password = await hashPassword(password);
    await target.save();

    await recordAuditLog({
      actor: req.user,
      action: 'admin.password_reset',
      targetType: 'admin',
      targetId: String(target._id),
      targetLabel: target.email,
      tenantId: target.tenantId,
      details: 'Password reset by Super Admin',
    });

    res.json({ ok: true, message: 'Password updated successfully.' });
  } catch (error) {
    res.status(400).json({
      ok: false,
      error:
        error instanceof Error ? error.message : 'Failed to reset password',
    });
  }
});

router.delete('/admins/:id', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const target = await User.findById(req.params.id);
    if (!target) {
      res.status(404).json({ error: 'Admin account not found.' });
      return;
    }
    if (String(target._id) === req.user?.userId) {
      res.status(400).json({ error: 'You cannot delete your own account.' });
      return;
    }
    if (target.role === 'super_admin') {
      const otherSupers = await User.countDocuments({
        _id: { $ne: target._id },
        role: 'super_admin',
      });
      if (otherSupers === 0) {
        res.status(400).json({
          error: 'Cannot delete the last remaining Super Admin account.',
        });
        return;
      }
    }

    await User.findByIdAndDelete(req.params.id);

    await recordAuditLog({
      actor: req.user,
      action: 'admin.delete',
      targetType: 'admin',
      targetId: String(target._id),
      targetLabel: target.email,
      tenantId: target.tenantId,
      details: `Deleted ${target.role} account`,
    });

    res.json({ ok: true, deleted: req.params.id });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to delete admin',
    });
  }
});

// ======================== TENANTS & SAAS PLANS ========================

router.get('/tenants', async (_req: Request, res: Response) => {
  try {
    await connectDB();
    await ensureDefaultTenant();

    const [tenants, users] = await Promise.all([
      Tenant.find().sort({ createdAt: 1 }).lean(),
      User.find().select('tenantId role status').lean(),
    ]);

    const enriched = tenants.map((t) => {
      const tenantUsers = users.filter((u) => (u.tenantId || 'default') === t.slug);
      return {
        ...t,
        adminCount: tenantUsers.length,
        activeAdminCount: tenantUsers.filter((u) => (u.status || 'active') === 'active')
          .length,
      };
    });

    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, tenants: enriched, planDefaults: PLAN_DEFAULTS });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to fetch tenants',
    });
  }
});

router.post('/tenants', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const body = req.body || {};
    const slug = String(body.slug || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const nameBn = String(body.nameBn || '').trim();
    const nameEn = String(body.nameEn || nameBn).trim();

    if (!slug || !nameEn) {
      res.status(400).json({ error: 'Tenant slug and name are required.' });
      return;
    }

    const exists = await Tenant.findOne({ slug });
    if (exists) {
      res.status(409).json({ error: `Tenant slug "${slug}" already exists.` });
      return;
    }

    const plan: TenantPlan = ['starter', 'professional', 'enterprise'].includes(
      body.plan
    )
      ? body.plan
      : 'starter';
    const defaults = PLAN_DEFAULTS[plan];

    const tenant = await Tenant.create({
      slug,
      nameBn: nameBn || nameEn,
      nameEn,
      customDomain: String(body.customDomain || '').trim(),
      plan,
      status: ['active', 'trial', 'suspended'].includes(body.status)
        ? body.status
        : 'trial',
      maxAdmins: Number(body.maxAdmins ?? defaults.maxAdmins),
      maxDoctors: Number(body.maxDoctors ?? defaults.maxDoctors),
      monthlyPrice: Number(body.monthlyPrice ?? defaults.monthlyPrice),
      contactEmail: String(body.contactEmail || '').trim(),
      contactPhone: String(body.contactPhone || '').trim(),
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : undefined,
      features: {
        ...defaults.features,
        ...(body.features && typeof body.features === 'object' ? body.features : {}),
      },
      notes: String(body.notes || '').trim(),
    });

    // Seed initial SiteContent for this tenant with its own name/contact info
    const initialContent = structuredClone(DEFAULT_SITE_CONTENT);
    initialContent.branding.name = { bn: tenant.nameBn, en: tenant.nameEn };
    if (tenant.contactEmail) initialContent.branding.email = tenant.contactEmail;
    if (tenant.contactPhone) {
      initialContent.branding.hotline = tenant.contactPhone;
      initialContent.branding.intlPhone = tenant.contactPhone;
    }
    await SiteContent.findOneAndUpdate(
      { tenantId: slug },
      {
        $set: {
          tenantId: slug,
          content: initialContent,
          updatedBy: req.user?.email || 'super_admin',
        },
      },
      { upsert: true }
    );

    await recordAuditLog({
      actor: req.user,
      action: 'tenant.create',
      targetType: 'tenant',
      targetId: String(tenant._id),
      targetLabel: tenant.slug,
      tenantId: tenant.slug,
      details: `Created tenant "${tenant.nameEn}" (${plan}, ${tenant.status})`,
    });

    res.status(201).json({ ok: true, tenant });
  } catch (error) {
    res.status(400).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to create tenant',
    });
  }
});

router.patch('/tenants/:id', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const tenant = await Tenant.findById(req.params.id);
    if (!tenant) {
      res.status(404).json({ error: 'Tenant not found.' });
      return;
    }

    const body = req.body || {};
    if (body.nameBn !== undefined) tenant.nameBn = String(body.nameBn).trim();
    if (body.nameEn !== undefined) tenant.nameEn = String(body.nameEn).trim();
    if (body.customDomain !== undefined) {
      tenant.customDomain = String(body.customDomain).trim();
    }
    if (body.contactEmail !== undefined) {
      tenant.contactEmail = String(body.contactEmail).trim();
    }
    if (body.contactPhone !== undefined) {
      tenant.contactPhone = String(body.contactPhone).trim();
    }
    if (body.notes !== undefined) tenant.notes = String(body.notes).trim();
    if (['starter', 'professional', 'enterprise'].includes(body.plan)) {
      tenant.plan = body.plan;
    }
    if (['active', 'trial', 'suspended'].includes(body.status)) {
      tenant.status = body.status;
    }
    if (body.maxAdmins !== undefined) tenant.maxAdmins = Math.max(1, Number(body.maxAdmins));
    if (body.maxDoctors !== undefined) tenant.maxDoctors = Math.max(1, Number(body.maxDoctors));
    if (body.monthlyPrice !== undefined) {
      tenant.monthlyPrice = Math.max(0, Number(body.monthlyPrice));
    }
    if (body.expiresAt !== undefined) {
      tenant.expiresAt = body.expiresAt ? new Date(body.expiresAt) : undefined;
    }
    if (body.features && typeof body.features === 'object') {
      tenant.features = {
        aiChatbot: Boolean(body.features.aiChatbot ?? tenant.features.aiChatbot),
        smsBooking: Boolean(body.features.smsBooking ?? tenant.features.smsBooking),
        socialAutoReply: Boolean(
          body.features.socialAutoReply ?? tenant.features.socialAutoReply
        ),
        customBranding: Boolean(
          body.features.customBranding ?? tenant.features.customBranding
        ),
        fullCms: Boolean(body.features.fullCms ?? tenant.features.fullCms),
      };
    }

    await tenant.save();

    await recordAuditLog({
      actor: req.user,
      action: 'tenant.update',
      targetType: 'tenant',
      targetId: String(tenant._id),
      targetLabel: tenant.slug,
      tenantId: tenant.slug,
      details: `Updated plan=${tenant.plan}, status=${tenant.status}, maxAdmins=${tenant.maxAdmins}`,
    });

    res.json({ ok: true, tenant });
  } catch (error) {
    res.status(400).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to update tenant',
    });
  }
});

router.delete('/tenants/:id', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const tenant = await Tenant.findById(req.params.id);
    if (!tenant) {
      res.status(404).json({ error: 'Tenant not found.' });
      return;
    }
    if (tenant.slug === 'default') {
      res
        .status(400)
        .json({ error: 'The default primary organization cannot be deleted.' });
      return;
    }

    await Tenant.findByIdAndDelete(req.params.id);
    await recordAuditLog({
      actor: req.user,
      action: 'tenant.delete',
      targetType: 'tenant',
      targetId: String(tenant._id),
      targetLabel: tenant.slug,
      tenantId: tenant.slug,
      details: `Deleted tenant "${tenant.nameEn}"`,
    });

    res.json({ ok: true, deleted: req.params.id });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error: error instanceof Error ? error.message : 'Failed to delete tenant',
    });
  }
});

// ======================== AUDIT LOGS ========================

router.get('/audit-logs', async (_req: Request, res: Response) => {
  try {
    await connectDB();
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
    res.set('Cache-Control', 'no-store');
    res.json({ ok: true, logs });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error:
        error instanceof Error ? error.message : 'Failed to load audit logs',
    });
  }
});

export const SuperAdminRoutes = router;
