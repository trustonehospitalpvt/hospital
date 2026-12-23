import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import SocialConnection from "@/models/SocialConnection";
import SocialSession from "@/models/SocialSession";
import {
  getFacebookAppConfig,
  getMetaWebhookVerifyToken,
  getWhatsAppConfig,
  maskSecret,
  subscribeFacebookPageWebhook,
} from "@/lib/social-messaging";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const [fbDoc, waDoc, fbSessions, waSessions] = await Promise.all([
    SocialConnection.findOne({ platform: "facebook" }).lean(),
    SocialConnection.findOne({ platform: "whatsapp" }).lean(),
    SocialSession.countDocuments({ platform: "facebook" }),
    SocialSession.countDocuments({ platform: "whatsapp" }),
  ]);

  const fbEnv = getFacebookAppConfig();
  const waEnv = getWhatsAppConfig();
  const verifyToken = getMetaWebhookVerifyToken();

  const origin =
    process.env.CLIENT_URL?.trim().replace(/\/+$/, "") || req.nextUrl.origin;

  const isReal = (v: string) =>
    Boolean(v) &&
    !/^(your_|optional_|change_this_)/i.test(v);

  const fbHasDbToken = Boolean(fbDoc?.active && isReal(fbDoc.pageAccessToken));
  const fbHasEnvToken = isReal(fbEnv.envPageAccessToken);
  const waHasDbToken = Boolean(waDoc?.active && isReal(waDoc.pageAccessToken));
  const waHasEnvToken =
    isReal(waEnv.accessToken) && isReal(waEnv.phoneNumberId);

  return NextResponse.json(
    {
      ok: true,
      origin,
      webhookVerifyConfigured: Boolean(verifyToken),
      webhookVerifyHint: maskSecret(verifyToken),
      facebook: {
        oauthConfigured: Boolean(fbEnv.appId && fbEnv.appSecret),
        connected: fbHasDbToken || fbHasEnvToken,
        source: fbHasDbToken ? "oauth" : fbHasEnvToken ? "env" : "none",
        pageId: fbDoc?.pageId || fbEnv.envPageId || "",
        pageName:
          fbDoc?.pageName ||
          (fbEnv.envPageId ? `Page ${fbEnv.envPageId}` : ""),
        tokenHint: maskSecret(
          fbDoc?.pageAccessToken || fbEnv.envPageAccessToken
        ),
        webhookSubscribed: Boolean(fbDoc?.webhookSubscribed),
        autoReplyEnabled: fbDoc ? fbDoc.autoReplyEnabled : true,
        messagesReplied: fbDoc?.messagesReplied || 0,
        activeSessions: fbSessions,
        lastWebhookAt: fbDoc?.lastWebhookAt || null,
        lastError: fbDoc?.lastError || "",
        connectedAt: fbDoc?.connectedAt || null,
        webhookUrl: `${origin}/api/webhooks/facebook`,
      },
      whatsapp: {
        connected: waHasDbToken || waHasEnvToken,
        source: waHasDbToken ? "dashboard" : waHasEnvToken ? "env" : "none",
        phoneNumberId:
          waDoc?.whatsappPhoneNumberId || waEnv.phoneNumberId || "",
        tokenHint: maskSecret(waDoc?.pageAccessToken || waEnv.accessToken),
        autoReplyEnabled: waDoc ? waDoc.autoReplyEnabled : true,
        messagesReplied: waDoc?.messagesReplied || 0,
        activeSessions: waSessions,
        lastWebhookAt: waDoc?.lastWebhookAt || null,
        lastError: waDoc?.lastError || "",
        webhookUrl: `${origin}/api/webhooks/whatsapp`,
      },
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const body = await req.json();
  const platform = body.platform === "whatsapp" ? "whatsapp" : "facebook";

  const update: Record<string, unknown> = { platform };
  if (typeof body.autoReplyEnabled === "boolean") {
    update.autoReplyEnabled = body.autoReplyEnabled;
  }

  let webhookSubscribed: boolean | undefined;
  let lastError: string | undefined;

  if (platform === "facebook") {
    if (typeof body.pageId === "string" && body.pageId.trim()) {
      update.pageId = body.pageId.trim();
    }
    if (typeof body.pageName === "string" && body.pageName.trim()) {
      update.pageName = body.pageName.trim();
    }
    if (typeof body.pageAccessToken === "string" && body.pageAccessToken.trim()) {
      const token = body.pageAccessToken.trim();
      const targetPageId = (body.pageId || "").trim() || "me";
      update.pageAccessToken = token;
      update.active = true;
      update.connectedBy = user.email;
      update.connectedAt = new Date();

      const sub = await subscribeFacebookPageWebhook(targetPageId, token);
      webhookSubscribed = sub.ok;
      lastError = sub.ok ? "" : sub.error || "";
    }
  } else {
    if (
      typeof body.whatsappPhoneNumberId === "string" &&
      body.whatsappPhoneNumberId.trim()
    ) {
      update.whatsappPhoneNumberId = body.whatsappPhoneNumberId.trim();
    }
    if (typeof body.accessToken === "string" && body.accessToken.trim()) {
      update.pageAccessToken = body.accessToken.trim();
      update.active = true;
      update.connectedBy = user.email;
      update.connectedAt = new Date();
    }
  }

  if (webhookSubscribed !== undefined) update.webhookSubscribed = webhookSubscribed;
  if (lastError !== undefined) update.lastError = lastError;

  await SocialConnection.findOneAndUpdate(
    { platform },
    { $set: update },
    { upsert: true, new: true }
  );

  return NextResponse.json({
    ok: true,
    webhookSubscribed,
    lastError,
  });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const platform =
    req.nextUrl.searchParams.get("platform") === "whatsapp"
      ? "whatsapp"
      : "facebook";

  await connectDB();
  await SocialConnection.findOneAndDelete({ platform });

  return NextResponse.json({ ok: true });
}
