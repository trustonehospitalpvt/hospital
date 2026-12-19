import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Notice from "@/models/Notice";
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
    if (body.textBn !== undefined) update.textBn = String(body.textBn).trim();
    if (body.textEn !== undefined) update.textEn = String(body.textEn).trim();
    if (body.link !== undefined) update.link = String(body.link).trim();
    if (body.startDate !== undefined) update.startDate = String(body.startDate).trim();
    if (body.endDate !== undefined) update.endDate = String(body.endDate).trim();
    if (body.priority !== undefined) update.priority = Number(body.priority);
    if (body.active !== undefined) update.active = Boolean(body.active);

    if (
      typeof update.startDate === "string" &&
      typeof update.endDate === "string" &&
      update.endDate < update.startDate
    ) {
      return NextResponse.json(
        { error: "End date must be on or after start date." },
        { status: 400 }
      );
    }

    const notice = await Notice.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    }).lean();

    if (!notice) {
      return NextResponse.json({ error: "Notice not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, notice });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update notice" },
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
    const deleted = await Notice.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ error: "Notice not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete notice" },
      { status: 400 }
    );
  }
}
