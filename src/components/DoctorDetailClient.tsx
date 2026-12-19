"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Building2,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  PhoneCall,
  Star,
  Stethoscope,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AppointmentForm from "@/components/AppointmentForm";
import { useLanguage } from "@/components/LanguageProvider";
import { HOSPITAL_LOCALIZED } from "@/lib/i18n";
import type { DoctorDTO } from "@/types/hospil";

export default function DoctorDetailClient({
  doctor,
  allDoctors,
}: {
  doctor: DoctorDTO;
  allDoctors: DoctorDTO[];
}) {
  const { lang, t, formatNum, deptLabel } = useLanguage();
  const info = HOSPITAL_LOCALIZED[lang];

  const credentials =
    doctor.credentials && doctor.credentials.length > 0
      ? doctor.credentials
      : doctor.qualification
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);

  const hospitalName =
    lang === "en" &&
    (!doctor.hospitalName ||
      doctor.hospitalName === HOSPITAL_LOCALIZED.bn.name)
      ? info.name
      : doctor.hospitalName || info.name;

  const hospitalAddress =
    lang === "en" &&
    (!doctor.hospitalAddress ||
      doctor.hospitalAddress === HOSPITAL_LOCALIZED.bn.address)
      ? info.address
      : doctor.hospitalAddress || info.address;

  const cleanPhoneHref = doctor.phone.replace(/[^+\d]/g, "");

  const sameDeptDoctors = allDoctors.filter(
    (d) => d._id !== doctor._id && d.department === doctor.department
  );
  const otherDoctors = allDoctors.filter(
    (d) => d._id !== doctor._id && d.department !== doctor.department
  );
  const relatedDoctors = [...sameDeptDoctors, ...otherDoctors].slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Top Doctor Hero Banner */}
      <section className="bg-[#0A1D37] text-white pt-8 pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/doctors"
            className="inline-flex items-center gap-2 text-xs font-semibold text-teal-300 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {t("সকল ডাক্তারের তালিকায় ফিরুন", "Back to All Doctors")}
            </span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Doctor Portrait */}
            <div className="lg:col-span-4">
              <div className="relative aspect-[4/4] sm:aspect-[4/4.2] max-w-sm mx-auto lg:mx-0 rounded-3xl overflow-hidden border-4 border-white/15 shadow-2xl bg-slate-800">
                <Image
                  src={doctor.imageUrl}
                  alt={doctor.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className="object-cover object-top"
                />
                <div className="absolute top-4 right-4 px-3 py-1 rounded-full bg-[#0A1D37]/90 text-white text-xs font-semibold inline-flex items-center gap-1 backdrop-blur-xs">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{formatNum(doctor.rating.toFixed(1))}</span>
                </div>
              </div>
            </div>

            {/* Hero Info */}
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3.5 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-xs font-semibold">
                  {deptLabel(doctor.department)}
                </span>
                <span className="px-3.5 py-1 rounded-full bg-white/10 text-slate-200 text-xs font-medium inline-flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-teal-400" />
                  <span>{hospitalName}</span>
                </span>
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                  {doctor.name}
                </h1>
                <p className="text-base sm:text-lg text-teal-300 font-semibold mt-2 flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 shrink-0" />
                  <span>{doctor.specialty}</span>
                </p>
              </div>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                {doctor.bio}
              </p>

              {/* Quick Meta Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 max-w-2xl">
                <div className="rounded-2xl bg-white/5 border border-white/10 px-4 py-3 flex items-start gap-3">
                  <Calendar className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                      {t("চেম্বারের দিন", "Chamber Days")}
                    </p>
                    <p className="text-sm font-semibold text-white mt-0.5">
                      {doctor.chamberDays || doctor.availability}
                    </p>
                  </div>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 px-4 py-3 flex items-start gap-3">
                  <Clock className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                      {t("সময়", "Time")}
                    </p>
                    <p className="text-sm font-semibold text-white mt-0.5">
                      {doctor.chamberTime || doctor.availability}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#book-doctor"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#0A1D37] font-bold text-sm shadow-lg shadow-teal-500/20 transition-all"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>
                    {t("এখনই অ্যাপয়েন্টমেন্ট নিন", "Book Appointment Now")}
                  </span>
                </a>
                <a
                  href={`tel:${cleanPhoneHref}`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-sm transition-all"
                >
                  <PhoneCall className="w-4 h-4 text-teal-300" />
                  <span>
                    {t("কল:", "Call:")} {doctor.phone}
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Embedded Booking Form */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            {doctor.scheduleNote && (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-3 text-amber-900">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                    {t(
                      "গুরুত্বপূর্ণ নোট / সময়সূচী যাচাই",
                      "Important Note / Schedule Verification"
                    )}
                  </p>
                  <p className="text-sm mt-1 leading-relaxed">
                    {doctor.scheduleNote}
                  </p>
                </div>
              </div>
            )}

            {/* Qualifications & Experience */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-5">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#0A1D37]">
                    {t(
                      "শিক্ষাগত যোগ্যতা ও অভিজ্ঞতা",
                      "Qualifications & Experience"
                    )}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {t(
                      "ডিগ্রি, ফেলোশিপ ও ক্লিনিক্যাল অভিজ্ঞতা",
                      "Degrees, Fellowships & Clinical Experience"
                    )}
                  </p>
                </div>
              </div>

              <ul className="space-y-3">
                {credentials.map((item, idx) => (
                  <li
                    key={`${item}-${idx}`}
                    className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-100/80"
                  >
                    <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span className="text-sm font-medium text-slate-800 leading-relaxed">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Chamber Schedule & Appointment Info */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-5">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#0A1D37]">
                    {t(
                      "চেম্বার ও অ্যাপয়েন্টমেন্ট তথ্য",
                      "Chamber & Appointment Info"
                    )}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {t(
                      "রোগী দেখার দিন, সময় ও হাসপাতালের ঠিকানা",
                      "Visiting Days, Hours & Hospital Location"
                    )}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    {t("চেম্বারের দিন", "Visiting Days")}
                  </p>
                  <p className="text-sm font-bold text-[#0A1D37] mt-1">
                    {doctor.chamberDays || doctor.availability}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    {t("চেম্বারের সময়", "Visiting Hours")}
                  </p>
                  <p className="text-sm font-bold text-[#0A1D37] mt-1">
                    {doctor.chamberTime || doctor.availability}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-teal-50/70 border border-teal-100">
                  <p className="text-xs font-semibold text-teal-700 uppercase tracking-wide">
                    {t(
                      "অ্যাপয়েন্টমেন্ট / সিরিয়াল নম্বর",
                      "Appointment / Serial Number"
                    )}
                  </p>
                  <a
                    href={`tel:${cleanPhoneHref}`}
                    className="inline-flex items-center gap-2 text-base font-extrabold text-teal-800 hover:text-teal-950 mt-1"
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>{doctor.phone}</span>
                  </a>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    {t("বিভাগ / বিশেষত্ব", "Department / Specialty")}
                  </p>
                  <p className="text-sm font-bold text-[#0A1D37] mt-1">
                    {deptLabel(doctor.department)}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#0A1D37] text-white flex items-start gap-3">
                <MapPin className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm">{hospitalName}</p>
                  <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                    {hospitalAddress}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Direct Booking Form */}
          <aside id="book-doctor" className="lg:col-span-5 lg:sticky lg:top-24">
            <AppointmentForm
              doctors={allDoctors}
              initialDoctorId={doctor._id}
              initialDepartment={doctor.department}
              lockedDoctor={doctor}
            />
          </aside>
        </div>

        {/* Related Doctors */}
        {relatedDoctors.length > 0 && (
          <section className="mt-16 pt-12 border-t border-slate-200/80">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-teal-600">
                  {t("আরও বিশেষজ্ঞ", "More Specialists")}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A1D37] mt-1">
                  {t("অন্যান্য বিশেষজ্ঞ চিকিৎসক", "Other Specialist Doctors")}
                </h2>
              </div>
              <Link
                href="/doctors"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-teal-900"
              >
                <span>
                  {t(
                    `সকল ${formatNum(allDoctors.length)} জন চিকিৎসক দেখুন`,
                    `View All ${formatNum(allDoctors.length)} Doctors`
                  )}
                </span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedDoctors.map((rel) => (
                <article
                  key={rel._id}
                  className="group bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
                >
                  <Link
                    href={`/doctors/${rel._id}`}
                    className="relative h-56 w-full bg-slate-100 overflow-hidden block"
                  >
                    <Image
                      src={rel.imageUrl}
                      alt={rel.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-xs font-semibold text-teal-700">
                      {deptLabel(rel.department)}
                    </span>
                  </Link>

                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="text-base font-bold text-[#0A1D37] group-hover:text-teal-700 transition-colors">
                      <Link href={`/doctors/${rel._id}`}>{rel.name}</Link>
                    </h3>
                    <p className="text-xs font-medium text-teal-600 mt-1">
                      {rel.specialty}
                    </p>
                    <p className="text-xs text-slate-500 mt-2 inline-flex items-start gap-1.5 line-clamp-2 flex-1">
                      <Award className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                      <span>{rel.qualification}</span>
                    </p>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                      <Link
                        href={`/doctors/${rel._id}`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-[#0A1D37] text-[#0A1D37] hover:text-white text-xs font-semibold transition-colors"
                      >
                        <span>{t("বিস্তারিত", "See More")}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`/doctors/${rel._id}#book-doctor`}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
                      >
                        <CalendarCheck className="w-3.5 h-3.5" />
                        <span>{t("বুক", "Book")}</span>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
