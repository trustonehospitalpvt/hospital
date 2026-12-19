"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  PhoneCall,
  Star,
} from "lucide-react";
import type { DoctorDTO } from "@/types/hospil";
import { useLanguage } from "@/components/LanguageProvider";

export default function LandingDoctorShowcase({
  doctors,
}: {
  doctors: DoctorDTO[];
}) {
  const { t, formatNum, deptLabel } = useLanguage();
  const departments = useMemo(() => {
    const unique = Array.from(new Set(doctors.map((d) => d.department)));
    return ["All", ...unique.slice(0, 6)];
  }, [doctors]);

  const [activeDept, setActiveDept] = useState("All");

  const visibleDoctors = useMemo(() => {
    const list =
      activeDept === "All"
        ? doctors
        : doctors.filter((d) => d.department === activeDept);
    return list.slice(0, 8);
  }, [doctors, activeDept]);

  return (
    <div className="space-y-8">
      {/* Department Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {departments.map((dep) => (
          <button
            key={dep}
            type="button"
            onClick={() => setActiveDept(dep)}
            className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              activeDept === dep
                ? "bg-[#1D6CF6] text-white shadow-sm shadow-blue-600/20"
                : "bg-slate-100 text-slate-700 hover:bg-blue-50 hover:text-[#1D6CF6]"
            }`}
          >
            {deptLabel(dep)}
          </button>
        ))}
      </div>

      {/* Doctors Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {visibleDoctors.map((doc) => (
          <article
            key={doc._id}
            className="group bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
          >
            <Link
              href={`/doctors/${doc._id}`}
              className="relative h-60 w-full bg-slate-100 overflow-hidden block"
            >
              <Image
                src={doc.imageUrl}
                alt={doc.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-semibold text-[#1D6CF6] shadow-xs">
                {deptLabel(doc.department)}
              </span>
              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#0A1D37]/85 text-white text-xs font-semibold inline-flex items-center gap-1">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {formatNum(doc.rating.toFixed(1))}
              </span>
            </Link>

            <div className="p-5 flex flex-col flex-1">
              <h3 className="text-base font-bold text-[#1E293B] group-hover:text-[#1D6CF6] transition-colors leading-snug">
                <Link href={`/doctors/${doc._id}`}>{doc.name}</Link>
              </h3>
              <p className="text-xs font-medium text-[#1D6CF6] mt-1 line-clamp-2">
                {doc.specialty}
              </p>

              <div className="mt-3 space-y-1 text-[11px] text-slate-500 flex-1">
                <p className="inline-flex items-start gap-1.5 line-clamp-2">
                  <Clock className="w-3.5 h-3.5 text-[#1D6CF6] shrink-0 mt-0.5" />
                  <span>{doc.availability}</span>
                </p>
                <p className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                  <PhoneCall className="w-3.5 h-3.5 text-[#1D6CF6] shrink-0" />
                  <span>{doc.phone}</span>
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                <Link
                  href={`/doctors/${doc._id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-[#1E293B] text-[#1E293B] hover:text-white text-xs font-semibold transition-colors"
                >
                  <span>{t("বিস্তারিত", "Details")}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href={`/doctors/${doc._id}#book-doctor`}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-2.5 px-3 rounded-xl bg-[#1D6CF6] hover:bg-[#1557D6] text-white text-xs font-semibold transition-colors"
                >
                  <CalendarCheck className="w-3.5 h-3.5" />
                  <span>{t("বুক করুন", "Book Now")}</span>
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
