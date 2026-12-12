import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Doctor from "@/models/Doctor";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const department = req.nextUrl.searchParams.get("department");
    const search = req.nextUrl.searchParams.get("search")?.trim();
    const featured = req.nextUrl.searchParams.get("featured");

    const filter: Record<string, unknown> = { deleted: { $ne: true } };
    if (department && department !== "All") {
      filter.department = department;
    }
    if (featured === "true") {
      filter.featured = true;
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { specialty: { $regex: search, $options: "i" } },
        { department: { $regex: search, $options: "i" } },
        { qualification: { $regex: search, $options: "i" } },
      ];
    }

    const doctors = await Doctor.find(filter).lean();
    doctors.sort((a, b) => {
      const orderA = typeof a.sortOrder === "number" ? a.sortOrder : 9999;
      const orderB = typeof b.sortOrder === "number" ? b.sortOrder : 9999;
      if (orderA !== orderB) return orderA - orderB;
      return String(a._id).localeCompare(String(b._id));
    });

    return NextResponse.json(
      { ok: true, doctors },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch doctors" },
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

    const baseSlug = String(body.name || "doctor")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    const slugKey =
      body.slugKey ||
      `${baseSlug || "doctor"}-${Date.now().toString(36)}`;

    const chamberDays = body.chamberDays || "";
    const chamberTime = body.chamberTime || "";
    const availability =
      body.availability ||
      (chamberDays && chamberTime
        ? `${chamberDays} · ${chamberTime}`
        : chamberDays || chamberTime || "প্রতিদিন (শুক্রবার ব্যতীত)");

    const lastDoctor = await Doctor.findOne({ deleted: { $ne: true } })
      .sort({ sortOrder: -1 })
      .select("sortOrder")
      .lean();
    const totalDoctors = await Doctor.countDocuments({ deleted: { $ne: true } });
    const nextSortOrder =
      lastDoctor && typeof lastDoctor.sortOrder === "number" && lastDoctor.sortOrder < 9000
        ? lastDoctor.sortOrder + 1
        : totalDoctors + 1;

    const doctor = await Doctor.create({
      slugKey,
      deleted: false,
      sortOrder:
        typeof body.sortOrder === "number" ? body.sortOrder : nextSortOrder,
      name: body.name,
      specialty: body.specialty,
      department: body.department,
      qualification: body.qualification,
      credentials: Array.isArray(body.credentials) ? body.credentials : [],
      experienceYears: Number(body.experienceYears ?? 5),
      consultationFee: Number(body.consultationFee ?? 0),
      rating: Number(body.rating ?? 4.9),
      bio: body.bio,
      availability,
      chamberDays,
      chamberTime,
      scheduleNote: body.scheduleNote || "",
      hospitalName: body.hospitalName || "ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)",
      hospitalAddress:
        body.hospitalAddress ||
        "হাসপাতাল রোড, (পুরাতন পাসপোর্ট অফিসের বিপরীত পাশে), মাইজদী, নোয়াখালী।",
      phone: body.phone || "01895-613801",
      email: body.email || "trustonehospitalpvt@gmail.com",
      imageUrl: body.imageUrl,
      imagePublicId: body.imagePublicId || "",
      featured: Boolean(body.featured ?? true),
    });

    return NextResponse.json({ ok: true, doctor }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create doctor" },
      { status: 400 }
    );
  }
}
