import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Doctor from "@/models/Doctor";
import Service from "@/models/Service";
import Appointment from "@/models/Appointment";
import BlogPost from "@/models/BlogPost";

export async function GET() {
  try {
    await connectDB();
    const [doctors, services, appointments, blogs] = await Promise.all([
      Doctor.countDocuments(),
      Service.countDocuments(),
      Appointment.countDocuments(),
      BlogPost.countDocuments(),
    ]);

    return NextResponse.json({
      ok: true,
      message: process.env.WELCOME_MESSAGE || "Welcome to Hospil Healthcare API!",
      database: {
        connected: true,
        mode: process.env.MONGO_PROD === "true" ? "production" : "development",
        counts: { doctors, services, appointments, blogs },
      },
      cloudinary: {
        configured: Boolean(
          process.env.CLOUDINARY_CLOUD_NAME &&
            process.env.CLOUDINARY_API_KEY &&
            process.env.CLOUDINARY_API_SECRET
        ),
        cloudName: process.env.CLOUDINARY_CLOUD_NAME || null,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Health check failed",
      },
      { status: 500 }
    );
  }
}
