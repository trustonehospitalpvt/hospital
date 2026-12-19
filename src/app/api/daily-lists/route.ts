import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import DailyDoctorList from "@/models/DailyDoctorList";
import AiConfig from "@/models/AiConfig";
import { getSessionUser } from "@/lib/auth";
import {
  formatDailyListEntriesForAi,
  formatIsoToDisplayBn,
  getDhakaTodayIso,
  getWeekdayForIso,
} from "@/lib/date-utils";
import type { DailyDoctorEntryDTO } from "@/types/hospil";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const date = req.nextUrl.searchParams.get("date")?.trim();

    if (date) {
      const list = await DailyDoctorList.findOne({ date }).lean();
      return NextResponse.json(
        { ok: true, list: list || null },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const lists = await DailyDoctorList.find()
      .sort({ date: -1 })
      .limit(60)
      .lean();

    return NextResponse.json(
      { ok: true, lists },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch daily doctor lists",
      },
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

    const date = String(body.date || "").trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json(
        { error: "Valid date (YYYY-MM-DD) is required." },
        { status: 400 }
      );
    }

    const rawEntries = Array.isArray(body.entries) ? body.entries : [];
    const entries: DailyDoctorEntryDTO[] = rawEntries
      .map((item: Record<string, unknown>, idx: number) => ({
        doctorId: String(item.doctorId || ""),
        name: String(item.name || "").trim(),
        designation: String(item.designation || "").trim(),
        specialty: String(item.specialty || "").trim(),
        department: String(item.department || "").trim(),
        chamberStart: String(item.chamberStart || "14:00").trim(),
        chamberEnd: String(item.chamberEnd || "20:00").trim(),
        imageUrl: String(item.imageUrl || "").trim(),
        phone: String(item.phone || "01895-613801").trim(),
        sortOrder:
          typeof item.sortOrder === "number" ? item.sortOrder : idx + 1,
      }))
      .filter((e: DailyDoctorEntryDTO) => e.name.length > 0);

    const styleId = Math.min(12, Math.max(1, Number(body.styleId ?? 1)));
    const published = Boolean(body.published ?? true);

    const list = await DailyDoctorList.findOneAndUpdate(
      { date },
      {
        $set: {
          date,
          titleBn:
            String(body.titleBn || "").trim() ||
            "যে সকল বিশেষজ্ঞ ডাক্তারগণ চেম্বার করবেন।",
          titleEn:
            String(body.titleEn || "").trim() ||
            "Specialist Doctors Available for Chamber",
          styleId,
          footerPhone: String(body.footerPhone || "+8801895613801").trim(),
          note: String(body.note || "").trim(),
          entries,
          published,
        },
      },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    // Only sync to legacy AiConfig when saving TODAY's list (never overwrite today with a future/past date!)
    const today = getDhakaTodayIso();
    if (published && date === today) {
      const weekday = getWeekdayForIso(date);
      await AiConfig.findOneAndUpdate(
        { key: "primary" },
        {
          $set: {
            key: "primary",
            dailyListDate: formatIsoToDisplayBn(date),
            dailyListDay: weekday.bn,
            dailyDoctorListText: formatDailyListEntriesForAi(entries, "bn"),
          },
        },
        { upsert: true }
      );
    }

    return NextResponse.json({ ok: true, list }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to save daily doctor list",
      },
      { status: 400 }
    );
  }
}
