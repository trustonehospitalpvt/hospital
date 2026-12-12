import { NextRequest, NextResponse } from "next/server";
import { processPatientMessage, type ChatContext } from "@/lib/chatbot";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const context = (body?.context || {}) as ChatContext;

    if (!message) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    const result = await processPatientMessage(message, context);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to process chat message.",
      },
      { status: 500 }
    );
  }
}
