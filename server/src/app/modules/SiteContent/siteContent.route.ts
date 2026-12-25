import { Router, Request, Response } from 'express';
import { connectDB } from '../../config/database.config';
import { getSessionUser } from '../../middlewares/auth';
import SiteContent from './siteContent.model';
import {
  DEFAULT_SITE_CONTENT,
  deepMergeContent,
} from './defaultSiteContent';
import { recordAuditLog } from '../AuditLog/auditLog.model';

const router = Router();

const VALID_SECTIONS = Object.keys(DEFAULT_SITE_CONTENT);

function resolveTenantSlug(req: Request, userTenantId?: string): string {
  const queryTenant =
    typeof req.query.tenant === 'string' ? req.query.tenant.trim().toLowerCase() : '';
  const bodyTenant =
    typeof req.body?.tenantId === 'string'
      ? req.body.tenantId.trim().toLowerCase()
      : '';
  const headerTenant =
    typeof req.headers['x-tenant-slug'] === 'string'
      ? req.headers['x-tenant-slug'].trim().toLowerCase()
      : '';
  return bodyTenant || queryTenant || headerTenant || userTenantId || 'default';
}

function canEditPages(user: { role: string; permissions?: string[] }): boolean {
  if (user.role === 'super_admin' || user.role === 'admin') return true;
  const perms = user.permissions || [];
  return perms.includes('pages');
}

router.get('/', async (req: Request, res: Response) => {
  try {
    await connectDB();
    const tenantId = resolveTenantSlug(req);
    const doc = await SiteContent.findOne({ tenantId }).lean();
    const merged = deepMergeContent(
      DEFAULT_SITE_CONTENT as unknown as Record<string, unknown>,
      (doc?.content as Record<string, unknown>) || null
    );

    res.set('Cache-Control', 'no-store');
    res.json({
      ok: true,
      tenantId,
      content: merged,
      updatedAt: doc?.updatedAt || null,
      updatedBy: doc?.updatedBy || null,
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error:
        error instanceof Error ? error.message : 'Failed to load site content',
    });
  }
});

router.put('/', async (req: Request, res: Response) => {
  try {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    if (!canEditPages(user)) {
      res
        .status(403)
        .json({ error: 'Forbidden: you do not have permission to edit pages.' });
      return;
    }

    await connectDB();
    const requestedTenant = resolveTenantSlug(req, user.tenantId);
    const tenantId =
      user.role === 'super_admin' ? requestedTenant : user.tenantId || 'default';

    const existing = await SiteContent.findOne({ tenantId });
    const currentContent = deepMergeContent(
      DEFAULT_SITE_CONTENT as unknown as Record<string, unknown>,
      (existing?.content as Record<string, unknown>) || null
    );

    const { section, data, content } = req.body || {};

    let nextContent: Record<string, unknown>;
    let auditDetail = '';

    if (typeof section === 'string' && VALID_SECTIONS.includes(section)) {
      nextContent = {
        ...currentContent,
        [section]: data,
      };
      auditDetail = `Updated section: ${section}`;
    } else if (content && typeof content === 'object') {
      nextContent = deepMergeContent(
        DEFAULT_SITE_CONTENT as unknown as Record<string, unknown>,
        content as Record<string, unknown>
      );
      auditDetail = 'Updated full site content';
    } else {
      res.status(400).json({
        error: 'Provide a valid { section, data } or { content } payload.',
      });
      return;
    }

    const updated = await SiteContent.findOneAndUpdate(
      { tenantId },
      {
        $set: {
          tenantId,
          content: nextContent,
          updatedBy: user.email,
        },
      },
      { upsert: true, new: true }
    ).lean();

    await recordAuditLog({
      actor: user,
      action: 'site_content.update',
      targetType: 'site-content',
      targetId: String(updated?._id || tenantId),
      targetLabel: typeof section === 'string' ? section : 'all-pages',
      tenantId,
      details: auditDetail,
    });

    res.json({
      ok: true,
      tenantId,
      content: deepMergeContent(
        DEFAULT_SITE_CONTENT as unknown as Record<string, unknown>,
        (updated?.content as Record<string, unknown>) || null
      ),
      updatedAt: updated?.updatedAt || null,
      updatedBy: updated?.updatedBy || user.email,
    });
  } catch (error) {
    res.status(400).json({
      ok: false,
      error:
        error instanceof Error ? error.message : 'Failed to save site content',
    });
  }
});

router.post('/reset', async (req: Request, res: Response) => {
  try {
    const user = getSessionUser(req);
    if (!user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    if (!canEditPages(user)) {
      res
        .status(403)
        .json({ error: 'Forbidden: you do not have permission to reset pages.' });
      return;
    }

    await connectDB();
    const requestedTenant = resolveTenantSlug(req, user.tenantId);
    const tenantId =
      user.role === 'super_admin' ? requestedTenant : user.tenantId || 'default';
    const section =
      typeof req.body?.section === 'string' ? req.body.section : undefined;

    let nextContent: Record<string, unknown>;
    if (section && VALID_SECTIONS.includes(section)) {
      const existing = await SiteContent.findOne({ tenantId }).lean();
      const merged = deepMergeContent(
        DEFAULT_SITE_CONTENT as unknown as Record<string, unknown>,
        (existing?.content as Record<string, unknown>) || null
      );
      nextContent = {
        ...merged,
        [section]: (DEFAULT_SITE_CONTENT as unknown as Record<string, unknown>)[
          section
        ],
      };
    } else {
      nextContent = structuredClone(
        DEFAULT_SITE_CONTENT as unknown as Record<string, unknown>
      );
    }

    const updated = await SiteContent.findOneAndUpdate(
      { tenantId },
      {
        $set: {
          tenantId,
          content: nextContent,
          updatedBy: user.email,
        },
      },
      { upsert: true, new: true }
    ).lean();

    await recordAuditLog({
      actor: user,
      action: 'site_content.reset',
      targetType: 'site-content',
      targetId: String(updated?._id || tenantId),
      targetLabel: section || 'all-pages',
      tenantId,
      details: `Reset ${section || 'all pages'} to default`,
    });

    res.json({
      ok: true,
      tenantId,
      content: nextContent,
      updatedAt: updated?.updatedAt || null,
    });
  } catch (error) {
    res.status(500).json({
      ok: false,
      error:
        error instanceof Error ? error.message : 'Failed to reset site content',
    });
  }
});

export const SiteContentRoutes = router;
