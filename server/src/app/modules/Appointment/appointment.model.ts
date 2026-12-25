import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAppointment extends Document {
  bookingCode: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  doctorId?: string;
  doctorName: string;
  department: string;
  appointmentDate: string;
  timeSlot: string;
  notes?: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  smsStatus?: "sent" | "failed" | "not_configured";
  smsMessage?: string;
  smsDetail?: string;
  smsSentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema = new Schema<IAppointment>(
  {
    bookingCode: { type: String, required: true, unique: true },
    patientName: { type: String, required: true, trim: true },
    patientEmail: { type: String, required: true, trim: true },
    patientPhone: { type: String, required: true, trim: true },
    doctorId: { type: String, default: "" },
    doctorName: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    appointmentDate: { type: String, required: true },
    timeSlot: { type: String, required: true },
    notes: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "pending",
    },
    smsStatus: {
      type: String,
      enum: ["sent", "failed", "not_configured"],
      default: "not_configured",
    },
    smsMessage: { type: String, default: "" },
    smsDetail: { type: String, default: "" },
    smsSentAt: { type: Date },
  },
  { timestamps: true }
);

const Appointment: Model<IAppointment> =
  mongoose.models.HospilAppointment ||
  mongoose.model<IAppointment>("HospilAppointment", AppointmentSchema);

export default Appointment;
