import crypto from 'crypto';
import type { Request } from 'express';
import { connectDB } from '../../config/database.config';
import { processPatientMessage, type ChatContext } from '../AI/chatbot';
import type { ChatHistoryTurn } from '../AI/gemini';
import SocialConnection, {
  ensureSocialMultiPageIndex,
} from './socialConnection.model';
import SocialSession from './socialSession.model';

const GRAPH_VERSION = 'v21.0';

function stripQuotes(val: string | undefined): string {
  return (val || '').trim().replace(/^['"]|['"]$/g, '').trim();
}

export function getMetaWebhookVerifyToken(): string {
  return (
    stripQuotes(process.env.META_WEBHOOK_VERIFY_TOKEN) ||
    stripQuotes(process.env.FACEBOOK_VERIFY_TOKEN) ||
    stripQuotes(process.env.WHATSAPP_VERIFY_TOKEN)
  );
}

/**
 * Resolves the real public origin of the running Express server.
 * Used for webhook callback URLs and Facebook OAuth redirect_uri.
 */
export function resolvePublicOrigin(req: Request): string {
  const fwdHost = (req.headers['x-forwarded-host'] as string | undefined)
    ?.split(',')[0]
    ?.trim();
  const host =
    fwdHost || (req.headers.host as string | undefined)?.split(',')[0]?.trim() || '';
  const fwdProto = (req.headers['x-forwarded-proto'] as string | undefined)
    ?.split(',')[0]
    ?.trim();
  const isReqLocal = !host || /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host);

  const reqOrigin = host
    ? `${fwdProto || req.protocol || (isReqLocal ? 'http' : 'https')}://${host}`
    : `http://localhost:${process.env.PORT || 5000}`;

  const envUrl = stripQuotes(process.env.SERVER_URL).replace(/\/+$/, '');
  const isEnvLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(envUrl);

  if (!isReqLocal) {
    return envUrl && !isEnvLocal ? envUrl : reqOrigin;
  }

  return envUrl || reqOrigin;
}

/**
 * Resolves the frontend client origin for redirecting back after OAuth.
 */
export function resolveClientOrigin(req: Request): string {
  const envUrl = stripQuotes(process.env.CLIENT_URL).replace(/\/+$/, '');
  if (envUrl) return envUrl;
  return resolvePublicOrigin(req);
}

export function getFacebookAppConfig() {
  return {
    appId: stripQuotes(process.env.FACEBOOK_APP_ID),
    appSecret: stripQuotes(process.env.FACEBOOK_APP_SECRET),
    envPageId: stripQuotes(process.env.FACEBOOK_PAGE_ID),
    envPageAccessToken: stripQuotes(process.env.FACEBOOK_PAGE_ACCESS_TOKEN),
  };
}

export function getWhatsAppConfig() {
  return {
    phoneNumberId: stripQuotes(process.env.WHATSAPP_PHONE_NUMBER_ID),
    accessToken: stripQuotes(process.env.WHATSAPP_ACCESS_TOKEN),
  };
}

export function verifyMetaSignature(
  rawBody: string,
  signatureHeader: string | null | undefined
): boolean {
  const { appSecret } = getFacebookAppConfig();
  if (!appSecret) {
    return true;
  }
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) {
    return false;
  }
  const expected =
    'sha256=' +
    crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex');
  const a = Buffer.from(signatureHeader);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function splitLongText(text: string, maxLen = 1900): string[] {
  const cleaned = text.trim();
  if (cleaned.length <= maxLen) return [cleaned];

  const chunks: string[] = [];
  let remaining = cleaned;
  while (remaining.length > maxLen) {
    let splitAt = remaining.lastIndexOf('\n', maxLen);
    if (splitAt < maxLen * 0.4) {
      splitAt = remaining.lastIndexOf(' ', maxLen);
    }
    if (splitAt < 1) splitAt = maxLen;
    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trim();
  }
  if (remaining) chunks.push(remaining);
  return chunks;
}

export async function getActiveFacebookCredentials(
  targetPageId?: string
): Promise<{
  pageId: string;
  pageName: string;
  pageAccessToken: string;
  autoReplyEnabled: boolean;
}> {
  await connectDB().catch(() => {});
  const envCfg = getFacebookAppConfig();

  if (targetPageId) {
    const matched = await SocialConnection.findOne({
      platform: 'facebook',
      pageId: targetPageId,
    })
      .lean()
      .catch(() => null);
    if (matched) {
      return {
        pageId: matched.pageId || targetPageId,
        pageName: matched.pageName || `Page ${targetPageId}`,
        pageAccessToken:
          matched.active && matched.pageAccessToken
            ? matched.pageAccessToken
            : envCfg.envPageId === targetPageId
              ? envCfg.envPageAccessToken
              : '',
        autoReplyEnabled: matched.active ? (matched.autoReplyEnabled ?? true) : false,
      };
    }
  }

  if (
    targetPageId &&
    envCfg.envPageId === targetPageId &&
    envCfg.envPageAccessToken
  ) {
    return {
      pageId: envCfg.envPageId,
      pageName: `Page ${envCfg.envPageId}`,
      pageAccessToken: envCfg.envPageAccessToken,
      autoReplyEnabled: true,
    };
  }

  const dbConn = await SocialConnection.findOne({
    platform: 'facebook',
    active: true,
  })
    .sort({ connectedAt: -1 })
    .lean()
    .catch(() => null);

  if (dbConn?.pageAccessToken) {
    return {
      pageId: dbConn.pageId || envCfg.envPageId || 'me',
      pageName: dbConn.pageName || 'Connected Facebook Page',
      pageAccessToken: dbConn.pageAccessToken,
      autoReplyEnabled: dbConn.autoReplyEnabled ?? true,
    };
  }

  return {
    pageId: envCfg.envPageId || 'me',
    pageName: envCfg.envPageId ? `Page ${envCfg.envPageId}` : '',
    pageAccessToken: envCfg.envPageAccessToken,
    autoReplyEnabled: true,
  };
}

export async function getActiveWhatsAppCredentials(): Promise<{
  phoneNumberId: string;
  accessToken: string;
  autoReplyEnabled: boolean;
}> {
  await connectDB().catch(() => {});
  const dbConn = await SocialConnection.findOne({ platform: 'whatsapp' })
    .lean()
    .catch(() => null);
  const envCfg = getWhatsAppConfig();

  return {
    phoneNumberId: dbConn?.whatsappPhoneNumberId || envCfg.phoneNumberId,
    accessToken: dbConn?.pageAccessToken || envCfg.accessToken,
    autoReplyEnabled: dbConn ? dbConn.autoReplyEnabled : true,
  };
}

export async function sendFacebookMessengerReply(
  recipientId: string,
  text: string,
  overrideToken?: string,
  overridePageId?: string
): Promise<{ ok: boolean; error?: string }> {
  const creds = await getActiveFacebookCredentials(overridePageId);
  const token = overrideToken || creds.pageAccessToken;
  const pageId = overridePageId || creds.pageId || 'me';

  if (!token) {
    return { ok: false, error: 'Facebook Page Access Token is not configured.' };
  }

  const chunks = splitLongText(text, 1900);
  for (const chunk of chunks) {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(
        pageId
      )}/messages?access_token=${encodeURIComponent(token)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient: { id: recipientId },
          messaging_type: 'RESPONSE',
          message: { text: chunk },
        }),
      }
    );

    if (!res.ok) {
      const errBody = await res.text();
      return {
        ok: false,
        error: `Meta Messenger API (${res.status}): ${errBody.slice(0, 260)}`,
      };
    }
  }

  return { ok: true };
}

export async function sendWhatsAppReply(
  toPhone: string,
  text: string,
  overridePhoneNumberId?: string,
  overrideToken?: string
): Promise<{ ok: boolean; error?: string }> {
  const creds = await getActiveWhatsAppCredentials();
  const phoneNumberId = overridePhoneNumberId || creds.phoneNumberId;
  const token = overrideToken || creds.accessToken;

  if (!phoneNumberId || !token) {
    return {
      ok: false,
      error: 'WhatsApp Phone Number ID or Access Token is not configured.',
    };
  }

  const chunks = splitLongText(text, 3800);
  for (const chunk of chunks) {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(
        phoneNumberId
      )}/messages`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: toPhone,
          type: 'text',
          text: { body: chunk },
        }),
      }
    );

    if (!res.ok) {
      const errBody = await res.text();
      return {
        ok: false,
        error: `WhatsApp Cloud API (${res.status}): ${errBody.slice(0, 260)}`,
      };
    }
  }

  return { ok: true };
}

export async function subscribeFacebookPageWebhook(
  pageId: string,
  pageAccessToken: string
): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(
        pageId
      )}/subscribed_apps?subscribed_fields=messages,messaging_postbacks&access_token=${encodeURIComponent(
        pageAccessToken
      )}`,
      { method: 'POST' }
    );
    if (!res.ok) {
      const errBody = await res.text();
      return {
        ok: false,
        error: `Webhook subscribe failed (${res.status}): ${errBody.slice(0, 240)}`,
      };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to subscribe webhook',
    };
  }
}

export async function handleSocialIncomingMessage(params: {
  platform: 'facebook' | 'whatsapp';
  senderId: string;
  text: string;
  pageId?: string;
}): Promise<{ ok: boolean; replied: boolean; error?: string }> {
  const { platform, senderId, text, pageId } = params;
  const trimmed = text.trim();
  if (!trimmed || !senderId) {
    return { ok: true, replied: false };
  }

  await connectDB();
  await ensureSocialMultiPageIndex();

  const creds =
    platform === 'facebook'
      ? await getActiveFacebookCredentials(pageId)
      : await getActiveWhatsAppCredentials();

  if (!creds.autoReplyEnabled) {
    return { ok: true, replied: false };
  }

  const resolvedPageId =
    platform === 'facebook' ? pageId || ('pageId' in creds ? creds.pageId : '') : '';
  const sessionKey =
    platform === 'facebook' && resolvedPageId
      ? `facebook:${resolvedPageId}:${senderId}`
      : `${platform}:${senderId}`;
  const session = await SocialSession.findOne({ sessionKey }).lean();

  const isFresh =
    session?.lastMessageAt &&
    Date.now() - new Date(session.lastMessageAt).getTime() <
      24 * 60 * 60 * 1000;

  const prevContext: ChatContext = isFresh ? session?.context || {} : {};
  const prevHistory: ChatHistoryTurn[] = isFresh
    ? (session?.history || []).slice(-8)
    : [];

  const result = await processPatientMessage(
    trimmed,
    prevContext,
    undefined,
    prevHistory
  );

  const fullReply = result.reply.trim();

  const updatedHistory: ChatHistoryTurn[] = [
    ...prevHistory,
    { role: 'user' as const, text: trimmed },
    { role: 'assistant' as const, text: fullReply },
  ].slice(-10);

  await SocialSession.findOneAndUpdate(
    { sessionKey },
    {
      $set: {
        sessionKey,
        platform,
        senderId,
        context: result.context,
        history: updatedHistory,
        lastMessageAt: new Date(),
      },
    },
    { upsert: true }
  );

  const sendResult =
    platform === 'facebook'
      ? await sendFacebookMessengerReply(
          senderId,
          fullReply,
          undefined,
          resolvedPageId || undefined
        )
      : await sendWhatsAppReply(senderId, fullReply);

  const filter =
    platform === 'facebook' && resolvedPageId
      ? { platform: 'facebook' as const, pageId: resolvedPageId }
      : { platform };

  await SocialConnection.findOneAndUpdate(
    filter,
    {
      $set: {
        platform,
        ...(platform === 'facebook' && resolvedPageId
          ? { pageId: resolvedPageId }
          : {}),
        lastWebhookAt: new Date(),
        lastError: sendResult.ok ? '' : sendResult.error || 'Send failed',
      },
      ...(sendResult.ok ? { $inc: { messagesReplied: 1 } } : {}),
    },
    { upsert: true }
  );

  return {
    ok: sendResult.ok,
    replied: sendResult.ok,
    error: sendResult.error,
  };
}

export function maskSecret(secret: string): string {
  if (!secret) return '';
  if (secret.length <= 10) return '••••••';
  return `${secret.slice(0, 6)}••••${secret.slice(-4)}`;
}
