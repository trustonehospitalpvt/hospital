import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import AiConfig from "@/models/AiConfig";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();
    let config = await AiConfig.findOne({ key: "primary" }).lean();
    if (!config) {
      config = {
        key: "primary",
        dailyListDate: "",
        dailyListDay: "",
        dailyDoctorListText: "",
        customKnowledgeText: "",
        autoBookingEnabled: true,
        autoReplyEnabled: true,
      } as never;
    }
    return NextResponse.json(
      { ok: true, config },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Failed to load AI config",
      },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = await req.json();

    const config = await AiConfig.findOneAndUpdate(
      { key: "primary" },
      {
        $set: {
          key: "primary",
          dailyListDate: String(body.dailyListDate ?? "").trim(),
          dailyListDay: String(body.dailyListDay ?? "").trim(),
          dailyDoctorListText: String(body.dailyDoctorListText ?? "").trim(),
          customKnowledgeText: String(body.customKnowledgeText ?? "").trim(),
          autoBookingEnabled: Boolean(body.autoBookingEnabled ?? true),
          autoReplyEnabled: Boolean(body.autoReplyEnabled ?? true),
        },
      },
      { upsert: true, new: true }
    ).lean();

    return NextResponse.json({ ok: true, config });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Failed to save AI config",
      },
      { status: 400 }
    );
  }
}
