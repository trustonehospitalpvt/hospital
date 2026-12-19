"use client";

import {
  Globe,
  HeartHandshake,
  MapPin,
  Microscope,
  MonitorCheck,
  PhoneCall,
  Stethoscope,
} from "lucide-react";
import { getPosterStyle } from "@/lib/poster-styles";
import {
  formatChamberRangeBn,
  formatChamberRangeEn,
  formatIsoToDisplayBn,
  formatIsoToDisplayEn,
  getWeekdayForIso,
} from "@/lib/date-utils";
import type { DailyDoctorEntryDTO } from "@/types/hospil";

export interface DailyListPosterProps {
  date: string;
  titleBn: string;
  titleEn: string;
  styleId: number;
  footerPhone: string;
  note?: string;
  entries: DailyDoctorEntryDTO[];
  posterLang?: "bn" | "en";
}

export default function DailyListPoster({
  date,
  titleBn,
  titleEn,
  styleId,
  footerPhone,
  note,
  entries,
  posterLang = "bn",
}: DailyListPosterProps) {
  const style = getPosterStyle(styleId);
  const weekday = getWeekdayForIso(date);
  const dateDisplay =
    posterLang === "en"
      ? `${formatIsoToDisplayEn(date)}, ${weekday.en}`
      : `${formatIsoToDisplayBn(date)} ইং, রোজঃ ${weekday.bn}`;

  const heading =
    posterLang === "en"
      ? `${dateDisplay} — ${titleEn || "Specialist Doctors Available for Chamber"}`
      : `${dateDisplay} ${titleBn || "যে সকল বিশেষজ্ঞ ডাক্তারগণ চেম্বার করবেন।"}`;

  const gridClass =
    style.layout === "one-col"
      ? "grid-cols-1"
      : style.layout === "three-col"
        ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        : "grid-cols-1 sm:grid-cols-2";

  const sortedEntries = [...entries].sort(
    (a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
  );

  return (
    <div
      id="daily-doctor-poster"
      className="w-full rounded-2xl overflow-hidden shadow-xl border border-slate-200/80 print:shadow-none print:rounded-none print:border-0"
      style={{ background: style.pageBg }}
    >
      {/* Poster Header */}
      <div
        className="px-5 py-4 flex flex-wrap items-center justify-between gap-4 border-b"
        style={{
          background: style.headerBg,
          color: style.headerText,
          borderColor: style.isDark ? "#334155" : "#E2E8F0",
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-white shadow-md p-1.5 flex items-center justify-center shrink-0 overflow-hidden border-2 border-emerald-600/30">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Trust One Hospital"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="text-xl sm:text-2xl font-extrabold leading-tight tracking-tight">
              Trust <span className="text-rose-500">1</span>ne{" "}
              <span
                className="font-bold"
                style={{
                  color:
                    style.headerText === "#FFFFFF" ? "#86EFAC" : "#067A3D",
                }}
              >
                Hospital (Pvt.)
              </span>
            </p>
            <p
              className="text-base sm:text-lg font-extrabold leading-tight"
              style={{
                color: style.headerText === "#FFFFFF" ? "#FDE68A" : "#DC2626",
              }}
            >
              ট্রাস্ট ওয়ান হসপিটাল (প্রাঃ)
            </p>
            <span
              className="inline-block mt-1 px-3 py-0.5 rounded-full text-[11px] font-bold"
              style={{
                background: style.taglineBg,
                color: style.taglineText,
              }}
            >
              {posterLang === "en"
                ? "Your Health, Our Commitment"
                : "আপনার স্বাস্থ্য, আমাদের অঙ্গীকার"}
            </span>
          </div>
        </div>

        {/* 4 Highlight Feature Icons (matching the example poster) */}
        <div className="hidden sm:grid grid-cols-4 gap-3 text-center">
          {[
            { icon: Stethoscope, bn: "বিশেষজ্ঞ ডাক্তার", en: "Specialists" },
            { icon: Microscope, bn: "আধুনিক ল্যাব", en: "Modern Lab" },
            { icon: MonitorCheck, bn: "ডিজিটাল সেবা", en: "Digital Care" },
            { icon: HeartHandshake, bn: "আন্তরিকতা", en: "Compassion" },
          ].map((feat) => (
            <div key={feat.en} className="flex flex-col items-center gap-1">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center shadow-sm"
                style={{
                  background: style.isDark
                    ? "#083344"
                    : style.headerText === "#FFFFFF"
                      ? "rgba(255,255,255,0.18)"
                      : "#0A1D37",
                  color: "#FFFFFF",
                }}
              >
                <feat.icon className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold leading-tight max-w-[60px]">
                {posterLang === "en" ? feat.en : feat.bn}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Contact Info Ribbon */}
      <div
        className="px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-bold"
        style={{ background: style.infoBarBg, color: style.infoBarText }}
      >
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span>
            {posterLang === "en"
              ? "Hospital Rd (Opp. Old Passport Office), Maizdee, Noakhali"
              : "হাসপাতাল রোড, (পুরাতন পাসপোর্ট অফিস এর বিপরীত পাশে), মাইজদী, নোয়াখালী।"}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 font-extrabold">
          <PhoneCall className="w-3.5 h-3.5 shrink-0" />
          <span>{footerPhone || "+880 1895613801"}</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <Globe className="w-3.5 h-3.5 shrink-0" />
          <span>trustonehospitalpvt.com</span>
        </span>
      </div>

      {/* Date Banner */}
      <div
        className="px-5 py-3 text-center border-b"
        style={{
          background: style.dateBannerBg,
          color: style.dateBannerText,
          borderColor: style.isDark ? "#334155" : "#E2E8F0",
        }}
      >
        <h2 className="text-sm sm:text-lg font-extrabold leading-snug">
          {heading}
        </h2>
      </div>

      {/* Doctors Grid */}
      <div className="p-4 sm:p-5">
        {sortedEntries.length === 0 ? (
          <div
            className="text-center py-12 rounded-xl border-2 border-dashed text-sm font-semibold"
            style={{
              borderColor: style.cardBorder,
              color: style.nameColor,
              opacity: 0.65,
            }}
          >
            {posterLang === "en"
              ? "Select doctors from the left panel to build today's poster."
              : "পোস্টার তৈরি করতে বাম পাশ থেকে চিকিৎসক নির্বাচন করুন।"}
          </div>
        ) : (
          <div className={`grid ${gridClass} gap-3`}>
            {sortedEntries.map((doc, idx) => {
              const rangeText =
                posterLang === "en"
                  ? formatChamberRangeEn(doc.chamberStart, doc.chamberEnd)
                  : formatChamberRangeBn(doc.chamberStart, doc.chamberEnd);

              return (
                <div
                  key={`${doc.doctorId || doc.name}-${idx}`}
                  className={`rounded-xl border p-2.5 flex items-center gap-3 ${
                    style.layout === "three-col"
                      ? "flex-col text-center p-3"
                      : ""
                  }`}
                  style={{
                    background: style.cardBg,
                    borderColor: style.cardBorder,
                  }}
                >
                  {/* Circular Portrait */}
                  <div
                    className={`rounded-full overflow-hidden shrink-0 bg-white flex items-center justify-center ${
                      style.layout === "one-col"
                        ? "w-16 h-16"
                        : style.layout === "three-col"
                          ? "w-16 h-16"
                          : "w-14 h-14"
                    }`}
                    style={{
                      border: `3px solid ${style.ringColor}`,
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={doc.imageUrl || "/logo.png"}
                      alt={doc.name}
                      className="w-full h-full object-cover object-top"
                    />
                  </div>

                  {/* Details */}
                  <div className="min-w-0 flex-1">
                    {doc.designation && (
                      <p
                        className="text-[10px] font-bold leading-none mb-0.5"
                        style={{ color: style.nameColor, opacity: 0.8 }}
                      >
                        {doc.designation}
                      </p>
                    )}
                    <h3
                      className={`font-extrabold leading-tight ${
                        style.layout === "three-col"
                          ? "text-xs sm:text-sm"
                          : "text-sm sm:text-[15px]"
                      }`}
                      style={{ color: style.nameColor }}
                    >
                      {doc.name}
                    </h3>
                    <p
                      className="text-[11px] font-bold mt-0.5 leading-snug"
                      style={{ color: style.specialtyColor }}
                    >
                      {doc.specialty}
                    </p>
                    <p
                      className="inline-block mt-1 px-2 py-0.5 rounded-md text-[11px] font-bold"
                      style={{
                        background: style.timeBg,
                        color: style.timeColor,
                      }}
                    >
                      {rangeText}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {note && (
          <p
            className="mt-3 text-center text-xs font-semibold px-3 py-2 rounded-lg"
            style={{
              background: style.timeBg,
              color: style.timeColor,
            }}
          >
            {note}
          </p>
        )}
      </div>

      {/* Footer Hotline CTA Banner */}
      <div className="px-4 pb-4">
        <div
          className="rounded-2xl px-5 py-3 flex flex-wrap items-center justify-center gap-3 sm:gap-5 shadow-md"
          style={{ background: style.footerBg, color: style.footerText }}
        >
          <span className="text-sm sm:text-base font-extrabold text-center leading-tight">
            {posterLang === "en"
              ? "Call for Serial / Appointment:"
              : "সিরিয়ালের জন্য যোগাযোগ করুনঃ"}
          </span>
          <span className="inline-flex items-center gap-2 bg-white text-[#0A1D37] px-4 py-1.5 rounded-full font-extrabold text-base sm:text-lg shadow-sm">
            <PhoneCall className="w-4 h-4 text-emerald-700" />
            <span>{footerPhone || "+8801895613801"}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
