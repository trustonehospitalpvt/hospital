import { Router, Request, Response } from 'express';
import { connectDB } from '../../config/database.config';
import { ensureDefaultTenant, ensureSuperAdmin } from '../../DB/seedAdmin';
import User from './auth.model';
import Tenant from '../Tenant/tenant.model';
import {
  AUTH_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  getSessionUser,
  signAccessToken,
  signRefreshToken,
  verifyPassword,
  verifyRefreshToken,
} from '../../middlewares/auth';
import config from '../../config';

const router = Router();

function getCookieOptions(req: Request, maxAgeSeconds: number) {
  const isHttps =
    req.protocol === 'https' || req.headers['x-forwarded-proto'] === 'https';
  const isProd = config.node_env === 'production' || Boolean(process.env.VERCEL);
  return {
    httpOnly: true,
    sameSite: (isProd && isHttps ? 'none' : 'lax') as 'none' | 'lax',
    secure: isHttps,
    path: '/',
    maxAge: maxAgeSeconds * 1000,
  };
}

router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    await connectDB();
    await ensureSuperAdmin();

    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const valid = await verifyPassword(String(password), user.password);
    if (!valid) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    if (user.status === 'suspended') {
      res.status(403).json({
        error:
          'Your account has been suspended by the Super Admin. Please contact support.',
      });
      return;
    }

    const tenantSlug = user.tenantId || 'default';
    let tenant = await Tenant.findOne({ slug: tenantSlug }).lean();
    if (!tenant && tenantSlug === 'default') {
      await ensureDefaultTenant();
      tenant = await Tenant.findOne({ slug: tenantSlug }).lean();
    }

    if (user.role !== 'super_admin' && tenant?.status === 'suspended') {
      res.status(403).json({
        error:
          'This organization subscription is currently suspended. Please contact the platform Super Admin.',
      });
      return;
    }

    user.lastLoginAt = new Date();
    await user.save();

    const payload = {
      userId: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
      tenantId: tenantSlug,
      permissions: Array.isArray(user.permissions) ? user.permissions : [],
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    res.cookie(AUTH_COOKIE_NAME, accessToken, getCookieOptions(req, 60 * 60 * 24));
    res.cookie(
      REFRESH_COOKIE_NAME,
      refreshToken,
      getCookieOptions(req, 60 * 60 * 24 * 7)
    );

    res.json({
      ok: true,
      user: payload,
      tenant: tenant
        ? {
            slug: tenant.slug,
            nameBn: tenant.nameBn,
            nameEn: tenant.nameEn,
            plan: tenant.plan,
            status: tenant.status,
            features: tenant.features,
          }
        : null,
      accessToken,
    });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Login failed',
    });
  }
});

router.post('/logout', (_req: Request, res: Response) => {
  res.clearCookie(AUTH_COOKIE_NAME, { path: '/' });
  res.clearCookie(REFRESH_COOKIE_NAME, { path: '/' });
  res.json({ ok: true });
});

router.get('/me', async (req: Request, res: Response) => {
  const session = getSessionUser(req);
  if (!session) {
    res.json({ authenticated: false, user: null, tenant: null });
    return;
  }

  try {
    await connectDB();
    const dbUser = await User.findById(session.userId)
      .select('name email role status tenantId permissions')
      .lean();

    if (!dbUser || dbUser.status === 'suspended') {
      res.json({ authenticated: false, user: null, tenant: null });
      return;
    }

    const tenantSlug = dbUser.tenantId || 'default';
    let tenant = await Tenant.findOne({ slug: tenantSlug }).lean();
    if (!tenant && tenantSlug === 'default') {
      await ensureDefaultTenant();
      tenant = await Tenant.findOne({ slug: tenantSlug }).lean();
    }

    if (dbUser.role !== 'super_admin' && tenant?.status === 'suspended') {
      res.json({ authenticated: false, user: null, tenant: null });
      return;
    }

    res.json({
      authenticated: true,
      user: {
        userId: String(dbUser._id),
        email: dbUser.email,
        name: dbUser.name,
        role: dbUser.role,
        tenantId: tenantSlug,
        permissions: Array.isArray(dbUser.permissions) ? dbUser.permissions : [],
      },
      tenant: tenant
        ? {
            slug: tenant.slug,
            nameBn: tenant.nameBn,
            nameEn: tenant.nameEn,
            plan: tenant.plan,
            status: tenant.status,
            features: tenant.features,
          }
        : null,
    });
  } catch {
    res.json({ authenticated: true, user: session, tenant: null });
  }
});

router.post('/refresh-token', async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
  if (!refreshToken) {
    res.status(401).json({ ok: false, error: 'Refresh token missing' });
    return;
  }
  const payload = verifyRefreshToken(refreshToken);
  if (!payload) {
    res.status(401).json({ ok: false, error: 'Invalid or expired refresh token' });
    return;
  }
  await connectDB();
  const dbUser = await User.findById(payload.userId).lean();
  if (!dbUser || dbUser.status === 'suspended') {
    res.status(403).json({ ok: false, error: 'Account suspended or removed' });
    return;
  }
  const cleanPayload = {
    userId: String(dbUser._id),
    email: dbUser.email,
    name: dbUser.name,
    role: dbUser.role,
    tenantId: dbUser.tenantId || 'default',
    permissions: Array.isArray(dbUser.permissions) ? dbUser.permissions : [],
  };
  const accessToken = signAccessToken(cleanPayload);
  res.cookie(AUTH_COOKIE_NAME, accessToken, getCookieOptions(req, 60 * 60 * 24));
  res.json({ ok: true, accessToken, user: cleanPayload });
});

export const AuthRoutes = router;
