import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Service from "@/models/Service";
import { getSessionUser } from "@/lib/auth";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const department = req.nextUrl.searchParams.get("department");
    const filter: Record<string, unknown> = {};
    if (department && department !== "All") {
      filter.department = department;
    }

    const services = await Service.find(filter).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ ok: true, services });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch services" },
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
    const slug = body.slug ? slugify(body.slug) : `${slugify(body.title)}-${Date.now().toString().slice(-4)}`;

    const features = Array.isArray(body.features)
      ? body.features
      : typeof body.features === "string"
        ? body.features
            .split(",")
            .map((s: string) => s.trim())
            .filter(Boolean)
        : [];

    const service = await Service.create({
      title: body.title,
      slug,
      department: body.department,
      shortDescription: body.shortDescription,
      description: body.description || body.shortDescription,
      icon: body.icon || "Stethoscope",
      priceRange: body.priceRange || "$60 - $250",
      features,
      imageUrl: body.imageUrl,
      imagePublicId: body.imagePublicId || "",
      featured: Boolean(body.featured ?? true),
    });

    return NextResponse.json({ ok: true, service }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create service" },
      { status: 400 }
    );
  }
}
