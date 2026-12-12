"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MessageSquareText,
  PhoneCall,
  Stethoscope,
  User,
} from "lucide-react";
import type { DoctorDTO } from "@/types/hospil";
import { getDeptBangla } from "@/lib/bangla";

const TIME_SLOTS = [
  "10:00 AM",
  "11:30 AM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:30 PM",
  "07:30 PM",
];

const TIME_SLOT_BN: Record<string, string> = {
  "10:00 AM": "সকাল ১০:০০",
  "11:30 AM": "সকাল ১১:৩০",
  "01:00 PM": "দুপুর ০১:০০",
  "02:00 PM": "দুপুর ০২:০০",
  "03:00 PM": "দুপুর ০৩:০০",
  "04:00 PM": "বিকাল ০৪:০০",
  "05:00 PM": "বিকাল ০৫:০০",
  "06:30 PM": "সন্ধ্যা ০৬:৩০",
  "07:30 PM": "রাত ০৭:৩০",
};

const FALLBACK_DEPARTMENTS = [
  "Neuro-Medicine & Surgery",
  "Pediatrics & Neonatology",
  "Pediatric Surgery",
  "ENT",
  "Urology",
  "Medicine & Chest",
  "Gynecology & Obstetrics",
  "Cardiology",
  "Burn & Plastic Surgery",
  "Orthopedics",
  "Dermatology & Venereology",
  "General Surgery",
];

interface AppointmentFormProps {
  doctors: DoctorDTO[];
  initialDoctorId?: string;
  initialDepartment?: string;
  initialDate?: string;
  lockedDoctor?: DoctorDTO;
}

export default function AppointmentForm({
  doctors,
  initialDoctorId = "",
  initialDepartment = "",
  initialDate = "",
  lockedDoctor,
}: AppointmentFormProps) {
  const matchedDoctor =
    lockedDoctor || doctors.find((d) => d._id === initialDoctorId);

  const departments = useMemo(() => {
    const unique = Array.from(
      new Set(doctors.map((d) => d.department).filter(Boolean))
    );
    const base = unique.length > 0 ? unique : FALLBACK_DEPARTMENTS;
    if (initialDepartment && !base.includes(initialDepartment)) {
      return [initialDepartment, ...base];
    }
    return base;
  }, [doctors, initialDepartment]);

  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [department, setDepartment] = useState(
    matchedDoctor?.department || initialDepartment || departments[0]
  );
  const [doctorId, setDoctorId] = useState(matchedDoctor?._id || "");
  const [appointmentDate, setAppointmentDate] = useState(
    initialDate || new Date(Date.now() + 86400000).toISOString().split("T")[0]
  );
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[3]);
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState<{
    bookingCode: string;
    doctorName: string;
    appointmentDate: string;
    timeSlot: string;
    patientPhone: string;
    sms?: {
      status: "sent" | "failed" | "not_configured";
      recipient: string;
      message: string;
      detail: string;
    };
  } | null>(null);

  const filteredDoctors = doctors.filter((d) => d.department === department);
  const activeDoctors = 10 > 0 ? filteredDoctors : doctors;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const selectedDoctor =
      lockedDoctor ||
      doctors.find((d) => d._id === doctorId) ||
      activeDoctors[0];

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          patientName,
          patientEmail,
          patientPhone,
          department: selectedDoctor?.department || department,
          doctorId: selectedDoctor?._id || "",
          doctorName: selectedDoctor?.name || "কর্তব্যরত বিশেষজ্ঞ",
          appointmentDate,
          timeSlot,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "অ্যাপয়েন্টমেন্ট বুক করা সম্ভব হয়নি।");
      }
      setConfirmation({
        bookingCode: data.appointment.bookingCode,
        doctorName: data.appointment.doctorName,
        appointmentDate: data.appointment.appointmentDate,
        timeSlot: data.appointment.timeSlot,
        patientPhone: data.appointment.patientPhone,
        sms: data.sms,
      });
      setPatientName("");
      setPatientEmail("");
      setPatientPhone("");
      setNotes("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "কিছু একটি সমস্যা হয়েছে, আবার চেষ্টা করুন।"
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-blue-100 shadow-xl text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-blue-50 text-[#1D6CF6] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-[#1D6CF6] text-xs font-bold mb-2">
            বুকিং সম্পন্ন হয়েছে
          </span>
          <h3 className="text-2xl font-bold text-[#1E293B]">
            আপনার অ্যাপয়েন্টমেন্ট গৃহীত হয়েছে
          </h3>
          <p className="text-slate-600 text-sm mt-1">
            আপনার সিরিয়াল / বুকিং কোড:{" "}
            <strong className="text-[#1D6CF6] font-mono">
              {confirmation.bookingCode}
            </strong>
          </p>
        </div>

        <div className="bg-slate-50 rounded-2xl p-4 text-sm text-left space-y-2 border border-slate-100">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">চিকিৎসক:</span>
            <span className="font-semibold text-slate-900 text-right">
              {confirmation.doctorName}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">তারিখ:</span>
            <span className="font-semibold text-slate-900">
              {confirmation.appointmentDate}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">সময়:</span>
            <span className="font-semibold text-slate-900">
              {TIME_SLOT_BN[confirmation.timeSlot] || confirmation.timeSlot}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">মোবাইল নম্বর:</span>
            <span className="font-semibold text-slate-900">
              {confirmation.patientPhone}
            </span>
          </div>
        </div>

        {confirmation.sms && (
          <div
            className={`rounded-2xl p-4 text-left border space-y-2 ${confirmation.sms.status === "sent"
              ? "bg-emerald-50 border-emerald-200 text-emerald-950"
              : confirmation.sms.status === "not_configured"
                ? "bg-blue-50 border-blue-200 text-blue-950"
                : "bg-amber-50 border-amber-200 text-amber-950"
              }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold">
                <MessageSquareText className="w-4 h-4" />
                {confirmation.sms.status === "sent"
                  ? "SMS সফলভাবে পাঠানো হয়েছে"
                  : confirmation.sms.status === "not_configured"
                    ? "SMS প্রস্তুত (BulkSMSBD কী সেট করুন)"
                    : "SMS ডেলিভারি বার্তা"}
              </span>
              <span className="text-[11px] font-mono opacity-80">
                {confirmation.sms.recipient}
              </span>
            </div>
            <p className="text-xs opacity-85">{confirmation.sms.detail}</p>
            <pre className="text-[11px] leading-relaxed font-mono bg-white/85 rounded-xl p-3 border border-black/5 whitespace-pre-wrap text-slate-800">
              {confirmation.sms.message}
            </pre>
          </div>
        )}

        <button
          type="button"
          onClick={() => setConfirmation(null)}
          className="px-6 py-3 rounded-xl bg-[#1D6CF6] hover:bg-[#1557D6] text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          নতুন অ্যাপয়েন্টমেন্ট বুক করুন
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-xl shadow-slate-900/5 space-y-5"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 gap-3">
        <div>
          <h3 className="text-xl font-bold text-[#1E293B]">
            {lockedDoctor
              ? "এই চিকিৎসকের সিরিয়াল দিন"
              : "অনলাইন অ্যাপয়েন্টমেন্ট ফর্ম"}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            বুক করলেই ডাক্তারের নাম, তারিখ ও সময়সহ সরাসরি SMS চলে যাবে
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-blue-50 text-[#1D6CF6] text-xs font-semibold shrink-0">
          তাৎক্ষণিক SMS
        </span>
      </div>

      {lockedDoctor && (
        <div className="rounded-2xl bg-blue-50/80 border border-blue-100 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-[#1D6CF6] font-bold text-sm">
            <Stethoscope className="w-4 h-4 shrink-0" />
            <span>{lockedDoctor.name}</span>
          </div>
          <p className="text-xs text-slate-700 font-medium">
            {lockedDoctor.specialty}
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#1D6CF6]" />
              <span>{lockedDoctor.availability}</span>
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#1E293B]">
              <PhoneCall className="w-3.5 h-3.5 text-[#1D6CF6]" />
              <span>{lockedDoctor.phone}</span>
            </span>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            রোগীর পূর্ণ নাম *
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              required
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="যেমন: মোঃ রহিম উদ্দিন"
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6CF6]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            মোবাইল নম্বর (SMS যাবে) *
          </label>
          <input
            type="tel"
            required
            value={patientPhone}
            onChange={(e) => setPatientPhone(e.target.value)}
            placeholder="018XX-XXXXXX"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6CF6]"
          />
        </div>

        <div className={lockedDoctor ? "sm:col-span-2" : ""}>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            ইমেইল ঠিকানা *
          </label>
          <input
            type="email"
            required
            value={patientEmail}
            onChange={(e) => setPatientEmail(e.target.value)}
            placeholder="patient@example.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6CF6]"
          />
        </div>

        {!lockedDoctor && (
          <>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                বিভাগ *
              </label>
              <select
                value={department}
                onChange={(e) => {
                  setDepartment(e.target.value);
                  setDoctorId("");
                }}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D6CF6]"
              >
                {departments.map((dep) => (
                  <option key={dep} value={dep}>
                    {getDeptBangla(dep)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                বিশেষজ্ঞ চিকিৎসক
              </label>
              <select
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1D6CF6]"
              >
                <option value="">প্রথম উপলব্ধ বিশেষজ্ঞ</option>
                {activeDoctors.map((doc) => (
                  <option key={doc._id} value={doc._id}>
                    {doc.name}
                    {doc.consultationFee > 0 ? ` (৳${doc.consultationFee})` : ""}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}

        <div className={lockedDoctor ? "sm:col-span-2" : ""}>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            পছন্দসই তারিখ *
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="date"
              required
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6CF6]"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-2">
          সময় নির্বাচন করুন *
        </label>
        <div className="grid grid-cols-3 gap-2">
          {TIME_SLOTS.map((slot) => (
            <button
              key={slot}
              type="button"
              onClick={() => setTimeSlot(slot)}
              className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-all flex items-center justify-center gap-1 cursor-pointer ${timeSlot === slot
                ? "bg-[#1D6CF6] text-white border-[#1D6CF6] shadow-xs"
                : "bg-slate-50 text-slate-700 border-slate-200 hover:border-[#1D6CF6]"
                }`}
            >
              <Clock className="w-3 h-3 hidden sm:inline" />
              {TIME_SLOT_BN[slot] || slot}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          রোগের বিবরণ বা নোট (ঐচ্ছিক)
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="আপনার শারীরিক সমস্যা বা পরামর্শের কারণ সংক্ষেপে লিখুন..."
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1D6CF6]"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 rounded-xl bg-[#1D6CF6] hover:bg-[#1557D6] disabled:opacity-60 text-white font-semibold text-sm shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
      >
        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>
          {submitting
            ? "বুকিং ও SMS পাঠানো হচ্ছে..."
            : "অ্যাপয়েন্টমেন্ট নিশ্চিত করুন"}
        </span>
      </button>
    </form>
  );
}
