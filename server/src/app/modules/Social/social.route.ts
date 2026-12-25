import crypto from 'crypto';
import { Router, Request, Response } from 'express';
import { getSessionUser } from '../../middlewares/auth';
import { connectDB } from '../../config/database.config';
import SocialConnection, {
  ensureSocialMultiPageIndex,
} from './socialConnection.model';
import SocialSession from './socialSession.model';
import {
  getFacebookAppConfig,
  getMetaWebhookVerifyToken,
  getWhatsAppConfig,
  maskSecret,
  resolveClientOrigin,
  resolvePublicOrigin,
  subscribeFacebookPageWebhook,
} from './social-messaging';

const router = Router();

const isReal = (v: string) =>
  Boolean(v) && !/^(your_|optional_|change_this_)/i.test(v);

router.get('/status', async (req: Request, res: Response) => {
  const user = getSessionUser(req);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  await connectDB();
  await ensureSocialMultiPageIndex();

  const [fbDocs, waDoc, allFbSessions, waSessions] = await Promise.all([
    SocialConnection.find({ platform: 'facebook' })
      .sort({ connectedAt: -1, createdAt: -1 })
      .lean(),
    SocialConnection.findOne({ platform: 'whatsapp' }).lean(),
    SocialSession.find({ platform: 'facebook' }).select('sessionKey').lean(),
    SocialSession.countDocuments({ platform: 'whatsapp' }),
  ]);

  const fbEnv = getFacebookAppConfig();
  const waEnv = getWhatsAppConfig();
  const verifyToken = getMetaWebhookVerifyToken();
  const origin = resolvePublicOrigin(req);

  const sessionCountByPage = new Map<string, number>();
  for (const s of allFbSessions) {
    const parts = s.sessionKey.split(':');
    const keyPageId = parts.length >= 3 ? parts[1] : '';
    sessionCountByPage.set(keyPageId, (sessionCountByPage.get(keyPageId) || 0) + 1);
  }

  const facebookPages = fbDocs.map((doc) => ({
    pageId: doc.pageId || '',
    pageName: doc.pageName || `Page ${doc.pageId || 'Unknown'}`,
    connected: Boolean(doc.active && isReal(doc.pageAccessToken)),
    source: isReal(doc.pageAccessToken) ? ('oauth' as const) : ('env' as const),
    tokenHint: maskSecret(doc.pageAccessToken),
    webhookSubscribed: Boolean(doc.webhookSubscribed),
    autoReplyEnabled: doc.autoReplyEnabled ?? true,
    messagesReplied: doc.messagesReplied || 0,
    activeSessions: sessionCountByPage.get(doc.pageId || '') || 0,
    lastWebhookAt: doc.lastWebhookAt || null,
    lastError: doc.lastError || '',
    connectedAt: doc.connectedAt || null,
  }));

  if (
    isReal(fbEnv.envPageAccessToken) &&
    isReal(fbEnv.envPageId) &&
    !facebookPages.some((p) => p.pageId === fbEnv.envPageId)
  ) {
    facebookPages.push({
      pageId: fbEnv.envPageId,
      pageName: `Page ${fbEnv.envPageId}`,
      connected: true,
      source: 'env',
      tokenHint: maskSecret(fbEnv.envPageAccessToken),
      webhookSubscribed: true,
      autoReplyEnabled: true,
      messagesReplied: 0,
      activeSessions: sessionCountByPage.get(fbEnv.envPageId) || 0,
      lastWebhookAt: null,
      lastError: '',
      connectedAt: null,
    });
  }

  const primaryFb = facebookPages[0];
  const waHasDbToken = Boolean(waDoc?.active && isReal(waDoc.pageAccessToken));
  const waHasEnvToken = isReal(waEnv.accessToken) && isReal(waEnv.phoneNumberId);

  res.set('Cache-Control', 'no-store');
  res.json({
    ok: true,
    origin,
    webhookVerifyConfigured: Boolean(verifyToken),
    webhookVerifyHint: maskSecret(verifyToken),
    facebookPages,
    facebook: {
      oauthConfigured: Boolean(fbEnv.appId && fbEnv.appSecret),
      connected: facebookPages.some((p) => p.connected),
      source: primaryFb?.source || 'none',
      pageId: primaryFb?.pageId || '',
      pageName: primaryFb?.pageName || '',
      tokenHint: primaryFb?.tokenHint || '',
      webhookSubscribed: Boolean(primaryFb?.webhookSubscribed),
      autoReplyEnabled: primaryFb ? primaryFb.autoReplyEnabled : true,
      messagesReplied: facebookPages.reduce((acc, p) => acc + p.messagesReplied, 0),
      activeSessions: allFbSessions.length,
      lastWebhookAt: primaryFb?.lastWebhookAt || null,
      lastError: primaryFb?.lastError || '',
      connectedAt: primaryFb?.connectedAt || null,
      webhookUrl: `${origin}/api/v1/webhooks/facebook`,
    },
    whatsapp: {
      connected: waHasDbToken || waHasEnvToken,
      source: waHasDbToken ? 'dashboard' : waHasEnvToken ? 'env' : 'none',
      phoneNumberId:
        waDoc?.whatsappPhoneNumberId ||
        (isReal(waEnv.phoneNumberId) ? waEnv.phoneNumberId : ''),
      tokenHint: maskSecret(
        waDoc?.pageAccessToken || (isReal(waEnv.accessToken) ? waEnv.accessToken : '')
      ),
      autoReplyEnabled: waDoc ? waDoc.autoReplyEnabled : true,
      messagesReplied: waDoc?.messagesReplied || 0,
      activeSessions: waSessions,
      lastWebhookAt: waDoc?.lastWebhookAt || null,
      lastError: waDoc?.lastError || '',
      webhookUrl: `${origin}/api/v1/webhooks/whatsapp`,
    },
  });
});

router.put('/status', async (req: Request, res: Response) => {
  const user = getSessionUser(req);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  await connectDB();
  await ensureSocialMultiPageIndex();

  const body = req.body || {};
  const platform = body.platform === 'whatsapp' ? 'whatsapp' : 'facebook';

  const update: Record<string, unknown> = { platform };
  if (typeof body.autoReplyEnabled === 'boolean') {
    update.autoReplyEnabled = body.autoReplyEnabled;
  }

  let webhookSubscribed: boolean | undefined;
  let lastError: string | undefined;

  if (platform === 'facebook') {
    const targetPageId = typeof body.pageId === 'string' ? body.pageId.trim() : '';

    if (!targetPageId) {
      res.status(400).json({ error: 'Facebook Page ID is required.' });
      return;
    }

    update.pageId = targetPageId;
    if (typeof body.pageName === 'string' && body.pageName.trim()) {
      update.pageName = body.pageName.trim();
    }

    if (typeof body.pageAccessToken === 'string' && body.pageAccessToken.trim()) {
      const token = body.pageAccessToken.trim();
      update.pageAccessToken = token;
      update.active = true;
      update.connectedBy = user.email;
      update.connectedAt = new Date();
      if (typeof body.autoReplyEnabled !== 'boolean') {
        update.autoReplyEnabled = true;
      }

      const sub = await subscribeFacebookPageWebhook(targetPageId, token);
      webhookSubscribed = sub.ok;
      lastError = sub.ok ? '' : sub.error || '';
    }

    if (webhookSubscribed !== undefined) update.webhookSubscribed = webhookSubscribed;
    if (lastError !== undefined) update.lastError = lastError;

    await SocialConnection.findOneAndUpdate(
      { platform: 'facebook', pageId: targetPageId },
      { $set: update },
      { upsert: true, new: true }
    );
  } else {
    if (
      typeof body.whatsappPhoneNumberId === 'string' &&
      body.whatsappPhoneNumberId.trim()
    ) {
      update.whatsappPhoneNumberId = body.whatsappPhoneNumberId.trim();
    }
    if (typeof body.accessToken === 'string' && body.accessToken.trim()) {
      update.pageAccessToken = body.accessToken.trim();
      update.active = true;
      update.connectedBy = user.email;
      update.connectedAt = new Date();
    }

    await SocialConnection.findOneAndUpdate(
      { platform: 'whatsapp' },
      { $set: update },
      { upsert: true, new: true }
    );
  }

  res.json({ ok: true, webhookSubscribed, lastError });
});

router.delete('/status', async (req: Request, res: Response) => {
  const user = getSessionUser(req);
  if (!user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const platform = req.query.platform === 'whatsapp' ? 'whatsapp' : 'facebook';
  const pageId = (req.query.pageId as string | undefined)?.trim();

  await connectDB();
  if (platform === 'facebook' && pageId) {
    await SocialConnection.findOneAndDelete({ platform: 'facebook', pageId });
  } else {
    await SocialConnection.findOneAndDelete({ platform });
  }

  res.json({ ok: true });
});

router.get('/facebook/connect', (req: Request, res: Response) => {
  const user = getSessionUser(req);
  const clientOrigin = resolveClientOrigin(req);
  if (!user) {
    res.redirect(`${clientOrigin}/admin`);
    return;
  }

  const { appId, appSecret } = getFacebookAppConfig();
  if (!appId || !appSecret) {
    res.redirect(`${clientOrigin}/admin?tab=social&fb=missing_env`);
    return;
  }

  const serverOrigin = resolvePublicOrigin(req);
  const redirectUri = `${serverOrigin}/api/v1/social/facebook/callback`;
  const state = crypto.randomBytes(24).toString('hex');

  const authUrl = new URL('https://www.facebook.com/v21.0/dialog/oauth');
  authUrl.searchParams.set('client_id', appId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set(
    'scope',
    'pages_show_list,pages_messaging,pages_manage_metadata,business_management'
  );
  authUrl.searchParams.set('response_type', 'code');

  res.cookie('fb_oauth_state', state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: serverOrigin.startsWith('https://'),
    maxAge: 600 * 1000,
    path: '/',
  });
  res.redirect(authUrl.toString());
});

router.get('/facebook/callback', async (req: Request, res: Response) => {
  const user = getSessionUser(req);
  const serverOrigin = resolvePublicOrigin(req);
  const clientOrigin = resolveClientOrigin(req);
  const backUrl = (status: string, detail?: string) => {
    const u = new URL('/admin', clientOrigin);
    u.searchParams.set('tab', 'social');
    u.searchParams.set('fb', status);
    if (detail) u.searchParams.set('msg', detail.slice(0, 140));
    return u.toString();
  };

  if (!user) {
    res.redirect(backUrl('unauthorized'));
    return;
  }

  const errorParam = req.query.error_description as string | undefined;
  if (errorParam) {
    res.redirect(backUrl('error', errorParam));
    return;
  }

  const code = req.query.code as string | undefined;
  const state = req.query.state as string | undefined;
  const expectedState = req.cookies?.fb_oauth_state as string | undefined;

  if (!code || !state || !expectedState || state !== expectedState) {
    res.redirect(backUrl('error', 'Invalid OAuth state. Please try again.'));
    return;
  }

  const { appId, appSecret } = getFacebookAppConfig();
  if (!appId || !appSecret) {
    res.redirect(backUrl('missing_env'));
    return;
  }

  const redirectUri = `${serverOrigin}/api/v1/social/facebook/callback`;

  try {
    const tokenUrl = new URL('https://graph.facebook.com/v21.0/oauth/access_token');
    tokenUrl.searchParams.set('client_id', appId);
    tokenUrl.searchParams.set('client_secret', appSecret);
    tokenUrl.searchParams.set('redirect_uri', redirectUri);
    tokenUrl.searchParams.set('code', code);

    const shortRes = await fetch(tokenUrl.toString());
    const shortData = (await shortRes.json()) as {
      access_token?: string;
      error?: { message?: string };
    };
    if (!shortRes.ok || !shortData.access_token) {
      res.redirect(
        backUrl(
          'error',
          shortData.error?.message || 'Failed to exchange Facebook OAuth code.'
        )
      );
      return;
    }

    const longUrl = new URL('https://graph.facebook.com/v21.0/oauth/access_token');
    longUrl.searchParams.set('grant_type', 'fb_exchange_token');
    longUrl.searchParams.set('client_id', appId);
    longUrl.searchParams.set('client_secret', appSecret);
    longUrl.searchParams.set('fb_exchange_token', shortData.access_token);

    const longRes = await fetch(longUrl.toString());
    const longData = (await longRes.json()) as { access_token?: string };
    const userToken = longData.access_token || shortData.access_token;

    const pagesRes = await fetch(
      `https://graph.facebook.com/v21.0/me/accounts?fields=id,name,access_token&access_token=${encodeURIComponent(
        userToken
      )}`
    );
    const pagesData = (await pagesRes.json()) as {
      data?: Array<{ id: string; name: string; access_token: string }>;
      error?: { message?: string };
    };

    const pages = pagesData.data || [];
    if (pages.length === 0) {
      res.redirect(
        backUrl(
          'error',
          pagesData.error?.message ||
            'No Facebook Pages found for this account. Make sure you are a Page Admin.'
        )
      );
      return;
    }

    await connectDB();
    await ensureSocialMultiPageIndex();

    const savedNames: string[] = [];
    for (const p of pages) {
      const existing = await SocialConnection.findOne({
        platform: 'facebook',
        pageId: p.id,
      }).lean();

      const subResult = await subscribeFacebookPageWebhook(p.id, p.access_token);

      await SocialConnection.findOneAndUpdate(
        { platform: 'facebook', pageId: p.id },
        {
          $set: {
            platform: 'facebook',
            pageId: p.id,
            pageName: p.name,
            pageAccessToken: p.access_token,
            webhookSubscribed: subResult.ok,
            active: true,
            autoReplyEnabled: existing ? existing.autoReplyEnabled : true,
            lastError: subResult.ok ? '' : subResult.error || '',
            connectedBy: user.email,
            connectedAt: new Date(),
          },
        },
        { upsert: true }
      );
      savedNames.push(p.name);
    }

    const summary =
      savedNames.length === 1
        ? savedNames[0]
        : `${savedNames.length} pages (${savedNames.join(', ')})`;

    res.clearCookie('fb_oauth_state', { path: '/' });
    res.redirect(backUrl('connected', summary));
  } catch (err) {
    res.redirect(
      backUrl(
        'error',
        err instanceof Error ? err.message : 'Facebook connect failed'
      )
    );
  }
});

export const SocialRoutes = router;
