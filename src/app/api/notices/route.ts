import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Notice from "@/models/Notice";
import { getSessionUser } from "@/lib/auth";
import { getDhakaTodayIso } from "@/lib/date-utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const activeOnly = req.nextUrl.searchParams.get("active") === "true";

    const query: Record<string, unknown> = {};
    if (activeOnly) {
      const today = getDhakaTodayIso();
      query.active = true;
      query.startDate = { $lte: today };
      query.endDate = { $gte: today };
    }

    const notices = await Notice.find(query)
      .sort({ priority: -1, startDate: -1, createdAt: -1 })
      .lean();

    return NextResponse.json(
      { ok: true, notices },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch notices" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = await req.json();

    const textBn = String(body.textBn || "").trim();
    const startDate = String(body.startDate || "").trim();
    const endDate = String(body.endDate || "").trim();

    if (!textBn || !startDate || !endDate) {
      return NextResponse.json(
        { error: "Notice text, start date, and end date are required." },
        { status: 400 }
      );
    }

    if (endDate < startDate) {
      return NextResponse.json(
        { error: "End date must be on or after start date." },
        { status: 400 }
      );
    }

    const notice = await Notice.create({
      textBn,
      textEn: String(body.textEn || "").trim(),
      link: String(body.link || "").trim(),
      startDate,
      endDate,
      priority: Number(body.priority ?? 0),
      active: Boolean(body.active ?? true),
    });

    return NextResponse.json({ ok: true, notice }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create notice" },
      { status: 400 }
    );
  }
}
