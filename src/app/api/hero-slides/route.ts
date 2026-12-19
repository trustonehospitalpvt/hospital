import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import HeroSlide from "@/models/HeroSlide";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const activeOnly = req.nextUrl.searchParams.get("active") === "true";
    const query = activeOnly ? { active: true } : {};

    const slides = await HeroSlide.find(query)
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();

    return NextResponse.json(
      { ok: true, slides },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch slides" },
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

    const titleLine1Bn = String(body.titleLine1Bn || "").trim();
    const imageUrl = String(body.imageUrl || "").trim();

    if (!titleLine1Bn || !imageUrl) {
      return NextResponse.json(
        { error: "Slide title (Bangla) and image are required." },
        { status: 400 }
      );
    }

    const count = await HeroSlide.countDocuments();
    const slide = await HeroSlide.create({
      eyebrowBn: String(body.eyebrowBn || "").trim(),
      eyebrowEn: String(body.eyebrowEn || "").trim(),
      titleLine1Bn,
      titleLine1En: String(body.titleLine1En || "").trim(),
      titleLine2Bn: String(body.titleLine2Bn || "").trim(),
      titleLine2En: String(body.titleLine2En || "").trim(),
      subtitleBn: String(body.subtitleBn || "").trim(),
      subtitleEn: String(body.subtitleEn || "").trim(),
      visitingHoursBn: String(body.visitingHoursBn || "").trim(),
      visitingHoursEn: String(body.visitingHoursEn || "").trim(),
      ctaLabelBn: String(body.ctaLabelBn || "ডাক্তার খুঁজুন").trim(),
      ctaLabelEn: String(body.ctaLabelEn || "Find a Doctor").trim(),
      ctaHref: String(body.ctaHref || "/doctors").trim(),
      imageUrl,
      imagePublicId: String(body.imagePublicId || "").trim(),
      sortOrder: Number(body.sortOrder ?? count + 1),
      active: Boolean(body.active ?? true),
    });

    return NextResponse.json({ ok: true, slide }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create slide" },
      { status: 400 }
    );
  }
}
