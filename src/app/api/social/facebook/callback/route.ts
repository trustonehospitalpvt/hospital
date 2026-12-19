import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import SocialConnection from "@/models/SocialConnection";
import {
  getFacebookAppConfig,
  subscribeFacebookPageWebhook,
} from "@/lib/social-messaging";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  const origin =
    process.env.CLIENT_URL?.trim().replace(/\/+$/, "") || req.nextUrl.origin;
  const backUrl = (status: string, detail?: string) => {
    const u = new URL("/admin", origin);
    u.searchParams.set("tab", "social");
    u.searchParams.set("fb", status);
    if (detail) u.searchParams.set("msg", detail.slice(0, 140));
    return NextResponse.redirect(u.toString());
  };

  if (!user) {
    return backUrl("unauthorized");
  }

  const errorParam = req.nextUrl.searchParams.get("error_description");
  if (errorParam) {
    return backUrl("error", errorParam);
  }

  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const expectedState = req.cookies.get("fb_oauth_state")?.value;

  if (!code || !state || !expectedState || state !== expectedState) {
    return backUrl("error", "Invalid OAuth state. Please try again.");
  }

  const { appId, appSecret } = getFacebookAppConfig();
  if (!appId || !appSecret) {
    return backUrl("missing_env");
  }

  const redirectUri = `${origin}/api/social/facebook/callback`;

  try {
    // 1. Exchange code for short-lived user access token
    const tokenUrl = new URL(
      "https://graph.facebook.com/v21.0/oauth/access_token"
    );
    tokenUrl.searchParams.set("client_id", appId);
    tokenUrl.searchParams.set("client_secret", appSecret);
    tokenUrl.searchParams.set("redirect_uri", redirectUri);
    tokenUrl.searchParams.set("code", code);

    const shortRes = await fetch(tokenUrl.toString());
    const shortData = (await shortRes.json()) as {
      access_token?: string;
      error?: { message?: string };
    };
    if (!shortRes.ok || !shortData.access_token) {
      return backUrl(
        "error",
        shortData.error?.message || "Failed to exchange Facebook OAuth code."
      );
    }

    // 2. Exchange for long-lived user access token (60 days)
    const longUrl = new URL(
      "https://graph.facebook.com/v21.0/oauth/access_token"
    );
    longUrl.searchParams.set("grant_type", "fb_exchange_token");
    longUrl.searchParams.set("client_id", appId);
    longUrl.searchParams.set("client_secret", appSecret);
    longUrl.searchParams.set("fb_exchange_token", shortData.access_token);

    const longRes = await fetch(longUrl.toString());
    const longData = (await longRes.json()) as { access_token?: string };
    const userToken = longData.access_token || shortData.access_token;

    // 3. Fetch managed Facebook Pages (Page tokens from long-lived user tokens do not expire!)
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
      return backUrl(
        "error",
        pagesData.error?.message ||
          "No Facebook Pages found for this account. Make sure you are a Page Admin."
      );
    }

    // Pick configured FACEBOOK_PAGE_ID if matched, otherwise first managed page
    const { envPageId } = getFacebookAppConfig();
    const chosen =
      (envPageId && pages.find((p) => p.id === envPageId)) || pages[0];

    // 4. Automatically subscribe the Page to Messenger webhooks
    const subResult = await subscribeFacebookPageWebhook(
      chosen.id,
      chosen.access_token
    );

    // 5. Save securely in MongoDB
    await connectDB();
    await SocialConnection.findOneAndUpdate(
      { platform: "facebook" },
      {
        $set: {
          platform: "facebook",
          pageId: chosen.id,
          pageName: chosen.name,
          pageAccessToken: chosen.access_token,
          webhookSubscribed: subResult.ok,
          active: true,
          autoReplyEnabled: true,
          lastError: subResult.ok ? "" : subResult.error || "",
          connectedBy: user.email,
          connectedAt: new Date(),
        },
      },
      { upsert: true }
    );

    const res = backUrl("connected", chosen.name);
    res.cookies.delete("fb_oauth_state");
    return res;
  } catch (err) {
    return backUrl(
      "error",
      err instanceof Error ? err.message : "Facebook connect failed"
    );
  }
}
