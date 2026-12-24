import crypto from "crypto";
import { connectDB } from "@/lib/mongodb";
import { processPatientMessage, type ChatContext } from "@/lib/chatbot";
import type { ChatHistoryTurn } from "@/lib/gemini";
import SocialConnection, {
  ensureSocialMultiPageIndex,
} from "@/models/SocialConnection";
import SocialSession from "@/models/SocialSession";

const GRAPH_VERSION = "v21.0";

function stripQuotes(val: string | undefined): string {
  return (val || "").trim().replace(/^['"]|['"]$/g, "").trim();
}

export function getMetaWebhookVerifyToken(): string {
  return (
    stripQuotes(process.env.META_WEBHOOK_VERIFY_TOKEN) ||
    stripQuotes(process.env.FACEBOOK_VERIFY_TOKEN) ||
    stripQuotes(process.env.WHATSAPP_VERIFY_TOKEN)
  );
}

/**
 * Resolves the real public origin of the running Next.js app.
 * Prevents a leftover CLIENT_URL=http://localhost:3000 on Vercel from
 * overriding https://hospital-tan-seven.vercel.app.
 */
export function resolvePublicOrigin(req: {
  headers: Headers;
  nextUrl: { origin: string };
}): string {
  const fwdHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = fwdHost || req.headers.get("host")?.split(",")[0]?.trim() || "";
  const fwdProto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const isReqLocal =
    !host || /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host);

  const reqOrigin = host
    ? `${fwdProto || (isReqLocal ? "http" : "https")}://${host}`
    : req.nextUrl.origin;

  const envUrl = stripQuotes(process.env.CLIENT_URL).replace(/\/+$/, "");
  const isEnvLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(
    envUrl
  );

  // On production (non-localhost request), never fall back to a localhost CLIENT_URL
  if (!isReqLocal) {
    return envUrl && !isEnvLocal ? envUrl : reqOrigin;
  }

  return envUrl || reqOrigin;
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
  signatureHeader: string | null
): boolean {
  const { appSecret } = getFacebookAppConfig();
  if (!appSecret) {
    // Allow local/testing setups where FACEBOOK_APP_SECRET isn't configured yet
    return true;
  }
  if (!signatureHeader || !signatureHeader.startsWith("sha256=")) {
    return false;
  }
  const expected =
    "sha256=" +
    crypto.createHmac("sha256", appSecret).update(rawBody).digest("hex");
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
    let splitAt = remaining.lastIndexOf("\n", maxLen);
    if (splitAt < maxLen * 0.4) {
      splitAt = remaining.lastIndexOf(" ", maxLen);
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

  // 1. Exact Page match in MongoDB (supports multiple connected Facebook Pages!)
  if (targetPageId) {
    const matched = await SocialConnection.findOne({
      platform: "facebook",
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
              : "",
        autoReplyEnabled: matched.active ? (matched.autoReplyEnabled ?? true) : false,
      };
    }
  }

  // 2. Fallback to ENV page match if targetPageId matches FACEBOOK_PAGE_ID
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

  // 3. Fallback when no targetPageId was supplied (first active connected page or ENV)
  const dbConn = await SocialConnection.findOne({
    platform: "facebook",
    active: true,
  })
    .sort({ connectedAt: -1 })
    .lean()
    .catch(() => null);

  if (dbConn?.pageAccessToken) {
    return {
      pageId: dbConn.pageId || envCfg.envPageId || "me",
      pageName: dbConn.pageName || "Connected Facebook Page",
      pageAccessToken: dbConn.pageAccessToken,
      autoReplyEnabled: dbConn.autoReplyEnabled ?? true,
    };
  }

  return {
    pageId: envCfg.envPageId || "me",
    pageName: envCfg.envPageId ? `Page ${envCfg.envPageId}` : "",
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
  const dbConn = await SocialConnection.findOne({ platform: "whatsapp" })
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
  const pageId = overridePageId || creds.pageId || "me";

  if (!token) {
    return { ok: false, error: "Facebook Page Access Token is not configured." };
  }

  const chunks = splitLongText(text, 1900);
  for (const chunk of chunks) {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(
        pageId
      )}/messages?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipient: { id: recipientId },
          messaging_type: "RESPONSE",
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
      error: "WhatsApp Phone Number ID or Access Token is not configured.",
    };
  }

  const chunks = splitLongText(text, 3800);
  for (const chunk of chunks) {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(
        phoneNumberId
      )}/messages`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: toPhone,
          type: "text",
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
      { method: "POST" }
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
      error: err instanceof Error ? err.message : "Failed to subscribe webhook",
    };
  }
}

export async function handleSocialIncomingMessage(params: {
  platform: "facebook" | "whatsapp";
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

  // Check if auto-reply is enabled for this EXACT Facebook Page or WhatsApp channel
  const creds =
    platform === "facebook"
      ? await getActiveFacebookCredentials(pageId)
      : await getActiveWhatsAppCredentials();

  if (!creds.autoReplyEnabled) {
    return { ok: true, replied: false };
  }

  const resolvedPageId =
    platform === "facebook" ? pageId || ("pageId" in creds ? creds.pageId : "") : "";
  const sessionKey =
    platform === "facebook" && resolvedPageId
      ? `facebook:${resolvedPageId}:${senderId}`
      : `${platform}:${senderId}`;
  const session = await SocialSession.findOne({ sessionKey }).lean();

  // Reset stale session after 24 hours of inactivity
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
    { role: "user" as const, text: trimmed },
    { role: "assistant" as const, text: fullReply },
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
    platform === "facebook"
      ? await sendFacebookMessengerReply(
          senderId,
          fullReply,
          undefined,
          resolvedPageId || undefined
        )
      : await sendWhatsAppReply(senderId, fullReply);

  const filter =
    platform === "facebook" && resolvedPageId
      ? { platform: "facebook" as const, pageId: resolvedPageId }
      : { platform };

  await SocialConnection.findOneAndUpdate(
    filter,
    {
      $set: {
        platform,
        ...(platform === "facebook" && resolvedPageId
          ? { pageId: resolvedPageId }
          : {}),
        lastWebhookAt: new Date(),
        lastError: sendResult.ok ? "" : sendResult.error || "Send failed",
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
  if (!secret) return "";
  if (secret.length <= 10) return "••••••";
  return `${secret.slice(0, 6)}••••${secret.slice(-4)}`;
}
