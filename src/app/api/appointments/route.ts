import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    await connectDB();
    const status = req.nextUrl.searchParams.get("status");
    const filter: Record<string, unknown> = {};
    if (status && status !== "all") {
      filter.status = status;
    }

    const appointments = await Appointment.find(filter)
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ ok: true, appointments });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to fetch appointments",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();

    const required = [
      "patientName",
      "patientEmail",
      "patientPhone",
      "doctorName",
      "department",
      "appointmentDate",
      "timeSlot",
    ];
    for (const field of required) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Missing required field: ${field}` },
          { status: 400 }
        );
      }
    }

    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    const bookingCode = `TOH-${new Date().getFullYear()}-${randomDigits}`;

    // Save as pending WITHOUT sending SMS. SMS is sent ONLY when admin confirms the booking!
    const appointment = await Appointment.create({
      bookingCode,
      patientName: body.patientName,
      patientEmail: body.patientEmail,
      patientPhone: body.patientPhone,
      doctorId: body.doctorId || "",
      doctorName: body.doctorName,
      department: body.department,
      appointmentDate: body.appointmentDate,
      timeSlot: body.timeSlot,
      notes: body.notes || "",
      status: "pending",
      smsStatus: "not_configured",
      smsDetail: "Pending admin confirmation — SMS will be sent when marked Confirmed.",
    });

    return NextResponse.json({ ok: true, appointment }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to book appointment",
      },
      { status: 400 }
    );
  }
}
