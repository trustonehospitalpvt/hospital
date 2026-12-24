import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import { getSessionUser } from "@/lib/auth";
import { sendAppointmentBookingSms, type SmsResult } from "@/lib/sms";
import { getDoctorById, getDoctors } from "@/lib/data";

export async function PATCH(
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
    const nextStatus = String(body.status || "").trim();

    const existing = await Appointment.findById(id);
    if (!existing) {
      return NextResponse.json(
        { error: "Appointment not found" },
        { status: 404 }
      );
    }

    const updatePayload: Record<string, unknown> = { status: nextStatus };
    let sms: SmsResult | undefined;

    // Send confirmation SMS ONLY when status is changed to "confirmed"
    // and confirmation SMS has not already been sent!
    if (nextStatus === "confirmed" && existing.smsStatus !== "sent") {
      let doctorPhone = "01895-613801";
      let chamberTime = "";
      try {
        const matchedDoctor =
          (existing.doctorId ? await getDoctorById(existing.doctorId) : null) ||
          (await getDoctors()).find((d) => d.name === existing.doctorName) ||
          null;
        if (matchedDoctor) {
          if (matchedDoctor.phone) doctorPhone = matchedDoctor.phone;
          if (matchedDoctor.chamberTime) chamberTime = matchedDoctor.chamberTime;
        }
      } catch {
        // Use default hotline if doctor lookup fails
      }

      sms = await sendAppointmentBookingSms({
        bookingCode: existing.bookingCode,
        patientName: existing.patientName,
        patientPhone: existing.patientPhone,
        doctorName: existing.doctorName,
        department: existing.department,
        appointmentDate: existing.appointmentDate,
        timeSlot: existing.timeSlot,
        doctorPhone,
        chamberTime,
      });

      updatePayload.smsStatus = sms.status;
      updatePayload.smsMessage = sms.message;
      updatePayload.smsDetail = sms.detail;
      if (sms.sentAt) {
        updatePayload.smsSentAt = new Date(sms.sentAt);
      }
    }

    const appointment = await Appointment.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true, runValidators: true }
    );

    return NextResponse.json({ ok: true, appointment, sms });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to update appointment",
      },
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
    const deleted = await Appointment.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json(
        { error: "Appointment not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ ok: true, deleted: id });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to delete appointment",
      },
      { status: 500 }
    );
  }
}
