import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getFacebookAppConfig } from "@/lib/social-messaging";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.redirect(new URL("/admin", req.url));
  }

  const { appId, appSecret } = getFacebookAppConfig();
  if (!appId || !appSecret) {
    return NextResponse.redirect(
      new URL("/admin?tab=social&fb=missing_env", req.url)
    );
  }

  const origin =
    process.env.CLIENT_URL?.trim().replace(/\/+$/, "") || req.nextUrl.origin;
  const redirectUri = `${origin}/api/social/facebook/callback`;
  const state = crypto.randomBytes(24).toString("hex");

  const authUrl = new URL("https://www.facebook.com/v21.0/dialog/oauth");
  authUrl.searchParams.set("client_id", appId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set(
    "scope",
    "pages_show_list,pages_messaging,pages_manage_metadata,business_management"
  );
  authUrl.searchParams.set("response_type", "code");

  const response = NextResponse.redirect(authUrl.toString());
  response.cookies.set("fb_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: origin.startsWith("https://"),
    maxAge: 600,
    path: "/",
  });
  return response;
}
