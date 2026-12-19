import { NextRequest, NextResponse } from "next/server";
import { processPatientMessage, type ChatContext } from "@/lib/chatbot";
import type { ChatHistoryTurn } from "@/lib/gemini";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    const context = (body?.context || {}) as ChatContext;
    const selectedDate =
      typeof body?.selectedDate === "string" ? body.selectedDate.trim() : undefined;
    const history: ChatHistoryTurn[] = Array.isArray(body?.history)
      ? body.history
          .filter(
            (item: unknown): item is ChatHistoryTurn =>
              Boolean(item) &&
              typeof item === "object" &&
              ((item as ChatHistoryTurn).role === "user" ||
                (item as ChatHistoryTurn).role === "assistant") &&
              typeof (item as ChatHistoryTurn).text === "string"
          )
          .slice(-10)
      : [];

    if (!message) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    const result = await processPatientMessage(
      message,
      context,
      selectedDate,
      history
    );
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
