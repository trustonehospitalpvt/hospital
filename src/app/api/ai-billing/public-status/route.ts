import { NextResponse } from "next/server";
import { checkAiAccess } from "@/lib/ai-billing";

export const dynamic = "force-dynamic";

/**
 * Public-safe status endpoint for the chat widget.
 * Never exposes wallet balance, invoices, or billing secrets.
 */
export async function GET() {
  try {
    const access = await checkAiAccess();
    return NextResponse.json(
      {
        ok: true,
        blocked: !access.allowed,
        reason: access.allowed ? null : access.reason || "low_balance",
        messageBn: access.allowed ? "" : access.messageBn,
        messageEn: access.allowed ? "" : access.messageEn,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      {
        ok: true,
        blocked: false,
        reason: null,
        messageBn: "",
        messageEn: "",
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }
}
