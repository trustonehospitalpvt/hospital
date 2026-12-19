import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import HeroSlide from "@/models/HeroSlide";
import { getSessionUser } from "@/lib/auth";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();
    const body = await req.json();

    const update: Record<string, unknown> = {};
    const stringFields = [
      "eyebrowBn",
      "eyebrowEn",
      "titleLine1Bn",
      "titleLine1En",
      "titleLine2Bn",
      "titleLine2En",
      "subtitleBn",
      "subtitleEn",
      "visitingHoursBn",
      "visitingHoursEn",
      "ctaLabelBn",
      "ctaLabelEn",
      "ctaHref",
      "imageUrl",
      "imagePublicId",
    ];
    for (const f of stringFields) {
      if (body[f] !== undefined) update[f] = String(body[f]).trim();
    }
    if (body.sortOrder !== undefined) update.sortOrder = Number(body.sortOrder);
    if (body.active !== undefined) update.active = Boolean(body.active);

    const slide = await HeroSlide.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).lean();

    if (!slide) {
      return NextResponse.json({ error: "Slide not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, slide });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update slide" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();
    const deleted = await HeroSlide.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Slide not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete slide" },
      { status: 400 }
    );
  }
}
