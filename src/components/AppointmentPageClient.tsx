"use client";

import { Clock, PhoneCall, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AppointmentForm from "@/components/AppointmentForm";
import { useLanguage } from "@/components/LanguageProvider";
import type { DoctorDTO } from "@/types/hospil";

export default function AppointmentPageClient({
  doctors,
  initialDoctorId,
  initialDepartment,
  initialDate,
}: {
  doctors: DoctorDTO[];
  initialDoctorId?: string;
  initialDepartment?: string;
  initialDate?: string;
}) {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <section className="bg-[#0A1D37] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold tracking-widest text-blue-400">
            {t(
              "অনলাইন অ্যাপয়েন্টমেন্ট · ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)",
              "Online Appointment · Trust One Hospital (Pvt.)"
            )}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-2">
            {t("অ্যাপয়েন্টমেন্ট বুক করুন", "Book an Appointment")}
          </h1>
          <p className="text-slate-300 mt-2 max-w-2xl text-sm sm:text-base">
            {t(
              "মাত্র ১ মিনিটে আপনার পছন্দের বিশেষজ্ঞ চিকিৎসকের সিরিয়াল দিন। বুকিং করলেই ডাক্তারের নাম, তারিখ, সময় ও সিরিয়াল কোডসহ SMS চলে যাবে।",
              "Schedule your consultation with a specialist in under a minute. Get an instant SMS with doctor’s name, date, time, and serial code."
            )}
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7">
            <AppointmentForm
              doctors={doctors}
              initialDoctorId={initialDoctorId}
              initialDepartment={initialDepartment}
              initialDate={initialDate}
            />
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-[#0A1D37]">
                {t("জরুরি সহায়তা প্রয়োজন?", "Need Immediate Assistance?")}
              </h3>
              <p className="text-sm text-slate-600">
                {t(
                  "জরুরি চিকিৎসা, বুকে ব্যথা বা শিশুদের তাৎক্ষণিক সেবার জন্য আমাদের ২৪/৭ হটলাইনে কল করুন অথবা সরাসরি জরুরি বিভাগে আসুন।",
                  "For emergency trauma, chest pain, or acute pediatric care, call our 24/7 dispatch line or visit the Emergency Wing directly."
                )}
              </p>
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-teal-50 text-teal-900">
                <PhoneCall className="w-5 h-5 text-teal-600" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                    {t("২৪/৭ জরুরি হটলাইন", "24/7 Emergency Hotline")}
                  </p>
                  <p className="font-bold text-base">01895-613801</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-[#0A1D37] font-bold">
                <Clock className="w-5 h-5 text-teal-600" />
                <span>{t("হাসপাতালের সময়সূচী", "Clinic Hours")}</span>
              </div>
              <div className="text-sm text-slate-600 space-y-1.5">
                <div className="flex justify-between">
                  <span>{t("শনি – বৃহস্পতিবার", "Saturday – Thursday")}</span>
                  <span className="font-semibold text-slate-900">
                    {t("সকাল ০৮:০০ – রাত ১০:০০", "8:00 AM – 10:00 PM")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t("শুক্রবার ওপিডি", "Friday OPD")}</span>
                  <span className="font-semibold text-slate-900">
                    {t("সকাল ০৯:০০ – বিকাল ০৫:০০", "9:00 AM – 5:00 PM")}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t("জরুরি বিভাগ ও আইসিইউ", "Emergency & ICU")}</span>
                  <span className="font-semibold text-teal-700">
                    {t("২৪ ঘণ্টা খোলা", "Open 24 Hours")}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-[#0A1D37] text-white rounded-3xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-teal-400 font-semibold text-sm">
                <ShieldCheck className="w-5 h-5" />
                <span>
                  {t("গোপনীয়তা ও নিরাপত্তা", "Privacy & Clinical Security")}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {t(
                  "আপনার যোগাযোগের তথ্য এবং অ্যাপয়েন্টমেন্টের বিবরণ শুধুমাত্র রোগী সেবার সমন্বয়ের জন্য নিরাপদে সংরক্ষণ করা হয়।",
                  "Your contact information and appointment preferences are stored securely strictly for patient coordination at Trust One Hospital."
                )}
              </p>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
