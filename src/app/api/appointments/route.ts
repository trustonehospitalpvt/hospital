import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import { getSessionUser } from "@/lib/auth";
import { sendAppointmentBookingSms } from "@/lib/sms";
import { getDoctorById, getDoctors } from "@/lib/data";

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

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const bookingCode = `TOH-${new Date().getFullYear()}-${randomDigits}`;

    let doctorPhone = "01895-613801";
    let chamberTime = "";
    const matchedDoctor =
      (body.doctorId ? await getDoctorById(body.doctorId) : null) ||
      (await getDoctors()).find((d) => d.name === body.doctorName) ||
      null;
    if (matchedDoctor) {
      if (matchedDoctor.phone) doctorPhone = matchedDoctor.phone;
      if (matchedDoctor.chamberTime) chamberTime = matchedDoctor.chamberTime;
    }

    const sms = await sendAppointmentBookingSms({
      bookingCode,
      patientName: body.patientName,
      patientPhone: body.patientPhone,
      doctorName: body.doctorName,
      department: body.department,
      appointmentDate: body.appointmentDate,
      timeSlot: body.timeSlot,
      doctorPhone,
      chamberTime,
    });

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
      smsStatus: sms.status,
      smsMessage: sms.message,
      smsDetail: sms.detail,
      smsSentAt: sms.sentAt ? new Date(sms.sentAt) : undefined,
    });

    return NextResponse.json({ ok: true, appointment, sms }, { status: 201 });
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
