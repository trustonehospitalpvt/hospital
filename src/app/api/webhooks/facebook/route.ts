import { NextRequest, NextResponse } from "next/server";
import {
  getMetaWebhookVerifyToken,
  handleSocialIncomingMessage,
  verifyMetaSignature,
} from "@/lib/social-messaging";

export const dynamic = "force-dynamic";

// Meta Webhook Verification Handshake
export async function GET(req: NextRequest) {
  const mode = req.nextUrl.searchParams.get("hub.mode");
  const token = req.nextUrl.searchParams.get("hub.verify_token");
  const challenge = req.nextUrl.searchParams.get("hub.challenge");
  const verifyToken = getMetaWebhookVerifyToken();

  if (mode === "subscribe" && verifyToken && token === verifyToken) {
    return new NextResponse(challenge || "OK", {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  }

  return NextResponse.json(
    { error: "Webhook verification failed. Check META_WEBHOOK_VERIFY_TOKEN." },
    { status: 403 }
  );
}

// Incoming Facebook Messenger Messages
export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-hub-signature-256");

  if (!verifyMetaSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  try {
    const body = JSON.parse(rawBody) as {
      object?: string;
      entry?: Array<{
        id?: string;
        messaging?: Array<{
          sender?: { id?: string };
          recipient?: { id?: string };
          message?: { text?: string; is_echo?: boolean };
          postback?: { payload?: string; title?: string };
        }>;
      }>;
    };

    if (body.object !== "page") {
      return NextResponse.json({ ok: true, ignored: true });
    }

    const jobs: Promise<unknown>[] = [];

    for (const entry of body.entry || []) {
      const pageId = entry.id || "";
      for (const event of entry.messaging || []) {
        // Ignore echo messages sent by our own Page
        if (event.message?.is_echo) continue;

        const senderId = event.sender?.id || "";
        const text =
          event.message?.text?.trim() ||
          event.postback?.title?.trim() ||
          event.postback?.payload?.trim() ||
          "";

        if (!senderId || !text) continue;

        jobs.push(
          handleSocialIncomingMessage({
            platform: "facebook",
            senderId,
            text,
            pageId,
          }).catch((err) => {
            console.error("Facebook Messenger auto-reply error:", err);
          })
        );
      }
    }

    await Promise.allSettled(jobs);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Facebook webhook parse error:", error);
    return NextResponse.json({ ok: true });
  }
}
