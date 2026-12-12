import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Doctor from "@/models/Doctor";
import { getSessionUser } from "@/lib/auth";
import { deleteFromCloudinary } from "@/lib/cloudinary";
import { HOSPITAL_INFO } from "@/lib/seed";

function buildDoctorQuery(id: string) {
  const decoded = decodeURIComponent(id);
  return mongoose.Types.ObjectId.isValid(decoded)
    ? { _id: decoded }
    : { slugKey: decoded };
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectDB();
    const doctor = await Doctor.findOne({
      ...buildDoctorQuery(id),
      deleted: { $ne: true },
    }).lean();
    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, doctor });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch doctor" },
      { status: 500 }
    );
  }
}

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

    const chamberDays = body.chamberDays ?? "";
    const chamberTime = body.chamberTime ?? "";
    const availability =
      body.availability ||
      (chamberDays && chamberTime
        ? `${chamberDays} · ${chamberTime}`
        : chamberDays || chamberTime || "প্রতিদিন (শুক্রবার ব্যতীত)");

    const updatePayload = {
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
      scheduleNote: body.scheduleNote ?? "",
      hospitalName: body.hospitalName || HOSPITAL_INFO.name,
      hospitalAddress: body.hospitalAddress || HOSPITAL_INFO.address,
      phone: body.phone || HOSPITAL_INFO.hotline,
      email: body.email || HOSPITAL_INFO.email,
      imageUrl: body.imageUrl,
      imagePublicId: body.imagePublicId ?? "",
      featured: Boolean(body.featured ?? true),
    };

    const doctor = await Doctor.findOneAndUpdate(
      buildDoctorQuery(id),
      { $set: updatePayload },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, doctor });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update doctor" },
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

    const doctor = await Doctor.findOneAndDelete(buildDoctorQuery(id));
    if (!doctor) {
      return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
    }
    if (doctor.imagePublicId) {
      await deleteFromCloudinary(doctor.imagePublicId).catch(() => {});
    }
    return NextResponse.json({ ok: true, deleted: id });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete doctor" },
      { status: 500 }
    );
  }
}
