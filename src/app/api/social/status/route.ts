import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import SocialConnection, {
  ensureSocialMultiPageIndex,
} from "@/models/SocialConnection";
import SocialSession from "@/models/SocialSession";
import {
  getFacebookAppConfig,
  getMetaWebhookVerifyToken,
  getWhatsAppConfig,
  maskSecret,
  resolvePublicOrigin,
  subscribeFacebookPageWebhook,
} from "@/lib/social-messaging";

export const dynamic = "force-dynamic";

const isReal = (v: string) =>
  Boolean(v) && !/^(your_|optional_|change_this_)/i.test(v);

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  await ensureSocialMultiPageIndex();

  const [fbDocs, waDoc, allFbSessions, waSessions] = await Promise.all([
    SocialConnection.find({ platform: "facebook" })
      .sort({ connectedAt: -1, createdAt: -1 })
      .lean(),
    SocialConnection.findOne({ platform: "whatsapp" }).lean(),
    SocialSession.find({ platform: "facebook" }).select("sessionKey").lean(),
    SocialSession.countDocuments({ platform: "whatsapp" }),
  ]);

  const fbEnv = getFacebookAppConfig();
  const waEnv = getWhatsAppConfig();
  const verifyToken = getMetaWebhookVerifyToken();
  const origin = resolvePublicOrigin(req);

  const sessionCountByPage = new Map<string, number>();
  for (const s of allFbSessions) {
    const parts = s.sessionKey.split(":");
    const keyPageId = parts.length >= 3 ? parts[1] : "";
    sessionCountByPage.set(
      keyPageId,
      (sessionCountByPage.get(keyPageId) || 0) + 1
    );
  }

  const facebookPages = fbDocs.map((doc) => ({
    pageId: doc.pageId || "",
    pageName: doc.pageName || `Page ${doc.pageId || "Unknown"}`,
    connected: Boolean(doc.active && isReal(doc.pageAccessToken)),
    source: isReal(doc.pageAccessToken) ? ("oauth" as const) : ("env" as const),
    tokenHint: maskSecret(doc.pageAccessToken),
    webhookSubscribed: Boolean(doc.webhookSubscribed),
    autoReplyEnabled: doc.autoReplyEnabled ?? true,
    messagesReplied: doc.messagesReplied || 0,
    activeSessions: sessionCountByPage.get(doc.pageId || "") || 0,
    lastWebhookAt: doc.lastWebhookAt || null,
    lastError: doc.lastError || "",
    connectedAt: doc.connectedAt || null,
  }));

  // Include ENV page if not already in MongoDB list
  if (
    isReal(fbEnv.envPageAccessToken) &&
    isReal(fbEnv.envPageId) &&
    !facebookPages.some((p) => p.pageId === fbEnv.envPageId)
  ) {
    facebookPages.push({
      pageId: fbEnv.envPageId,
      pageName: `Page ${fbEnv.envPageId}`,
      connected: true,
      source: "env",
      tokenHint: maskSecret(fbEnv.envPageAccessToken),
      webhookSubscribed: true,
      autoReplyEnabled: true,
      messagesReplied: 0,
      activeSessions: sessionCountByPage.get(fbEnv.envPageId) || 0,
      lastWebhookAt: null,
      lastError: "",
      connectedAt: null,
    });
  }

  const primaryFb = facebookPages[0];
  const waHasDbToken = Boolean(waDoc?.active && isReal(waDoc.pageAccessToken));
  const waHasEnvToken =
    isReal(waEnv.accessToken) && isReal(waEnv.phoneNumberId);

  return NextResponse.json(
    {
      ok: true,
      origin,
      webhookVerifyConfigured: Boolean(verifyToken),
      webhookVerifyHint: maskSecret(verifyToken),
      facebookPages,
      facebook: {
        oauthConfigured: Boolean(fbEnv.appId && fbEnv.appSecret),
        connected: facebookPages.some((p) => p.connected),
        source: primaryFb?.source || "none",
        pageId: primaryFb?.pageId || "",
        pageName: primaryFb?.pageName || "",
        tokenHint: primaryFb?.tokenHint || "",
        webhookSubscribed: Boolean(primaryFb?.webhookSubscribed),
        autoReplyEnabled: primaryFb ? primaryFb.autoReplyEnabled : true,
        messagesReplied: facebookPages.reduce(
          (acc, p) => acc + p.messagesReplied,
          0
        ),
        activeSessions: allFbSessions.length,
        lastWebhookAt: primaryFb?.lastWebhookAt || null,
        lastError: primaryFb?.lastError || "",
        connectedAt: primaryFb?.connectedAt || null,
        webhookUrl: `${origin}/api/webhooks/facebook`,
      },
      whatsapp: {
        connected: waHasDbToken || waHasEnvToken,
        source: waHasDbToken ? "dashboard" : waHasEnvToken ? "env" : "none",
        phoneNumberId:
          waDoc?.whatsappPhoneNumberId ||
          (isReal(waEnv.phoneNumberId) ? waEnv.phoneNumberId : ""),
        tokenHint: maskSecret(
          waDoc?.pageAccessToken ||
            (isReal(waEnv.accessToken) ? waEnv.accessToken : "")
        ),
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
  await ensureSocialMultiPageIndex();

  const body = await req.json();
  const platform = body.platform === "whatsapp" ? "whatsapp" : "facebook";

  const update: Record<string, unknown> = { platform };
  if (typeof body.autoReplyEnabled === "boolean") {
    update.autoReplyEnabled = body.autoReplyEnabled;
  }

  let webhookSubscribed: boolean | undefined;
  let lastError: string | undefined;

  if (platform === "facebook") {
    const targetPageId =
      typeof body.pageId === "string" ? body.pageId.trim() : "";

    if (!targetPageId) {
      return NextResponse.json(
        { error: "Facebook Page ID is required." },
        { status: 400 }
      );
    }

    update.pageId = targetPageId;
    if (typeof body.pageName === "string" && body.pageName.trim()) {
      update.pageName = body.pageName.trim();
    }

    if (
      typeof body.pageAccessToken === "string" &&
      body.pageAccessToken.trim()
    ) {
      const token = body.pageAccessToken.trim();
      update.pageAccessToken = token;
      update.active = true;
      update.connectedBy = user.email;
      update.connectedAt = new Date();
      if (typeof body.autoReplyEnabled !== "boolean") {
        update.autoReplyEnabled = true;
      }

      const sub = await subscribeFacebookPageWebhook(targetPageId, token);
      webhookSubscribed = sub.ok;
      lastError = sub.ok ? "" : sub.error || "";
    }

    if (webhookSubscribed !== undefined)
      update.webhookSubscribed = webhookSubscribed;
    if (lastError !== undefined) update.lastError = lastError;

    await SocialConnection.findOneAndUpdate(
      { platform: "facebook", pageId: targetPageId },
      { $set: update },
      { upsert: true, new: true }
    );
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

    await SocialConnection.findOneAndUpdate(
      { platform: "whatsapp" },
      { $set: update },
      { upsert: true, new: true }
    );
  }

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
  const pageId = req.nextUrl.searchParams.get("pageId")?.trim();

  await connectDB();
  if (platform === "facebook" && pageId) {
    await SocialConnection.findOneAndDelete({ platform: "facebook", pageId });
  } else {
    await SocialConnection.findOneAndDelete({ platform });
  }

  return NextResponse.json({ ok: true });
}
