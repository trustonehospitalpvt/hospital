import { NextRequest, NextResponse } from "next/server";
import {
  getMetaWebhookVerifyToken,
  handleSocialIncomingMessage,
  verifyMetaSignature,
} from "@/lib/social-messaging";

export const dynamic = "force-dynamic";

// Meta WhatsApp Webhook Verification Handshake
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

// Incoming WhatsApp Cloud API Messages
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
        changes?: Array<{
          field?: string;
          value?: {
            messages?: Array<{
              from?: string;
              type?: string;
              text?: { body?: string };
              interactive?: {
                button_reply?: { title?: string };
                list_reply?: { title?: string };
              };
            }>;
          };
        }>;
      }>;
    };

    const jobs: Promise<unknown>[] = [];

    for (const entry of body.entry || []) {
      for (const change of entry.changes || []) {
        if (change.field && change.field !== "messages") continue;
        for (const msg of change.value?.messages || []) {
          const from = msg.from || "";
          const text =
            msg.text?.body?.trim() ||
            msg.interactive?.button_reply?.title?.trim() ||
            msg.interactive?.list_reply?.title?.trim() ||
            "";

          if (!from || !text) continue;

          jobs.push(
            handleSocialIncomingMessage({
              platform: "whatsapp",
              senderId: from,
              text,
            }).catch((err) => {
              console.error("WhatsApp auto-reply error:", err);
            })
          );
        }
      }
    }

    await Promise.allSettled(jobs);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("WhatsApp webhook parse error:", error);
    return NextResponse.json({ ok: true });
  }
}
