"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  Clock,
  PhoneCall,
  Search,
  Star,
} from "lucide-react";
import type { DoctorDTO } from "@/types/hospil";
import { useLanguage } from "@/components/LanguageProvider";

export default function DoctorDirectory({ doctors }: { doctors: DoctorDTO[] }) {
  const { t, formatNum, deptLabel } = useLanguage();
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("All");

  const departments = useMemo(() => {
    const set = new Set(doctors.map((d) => d.department));
    return ["All", ...Array.from(set)];
  }, [doctors]);

  const filtered = useMemo(() => {
    return doctors.filter((doc) => {
      const matchesDept = department === "All" || doc.department === department;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q) ||
        doc.department.toLowerCase().includes(q) ||
        deptLabel(doc.department).toLowerCase().includes(q) ||
        doc.qualification.toLowerCase().includes(q) ||
        (doc.credentials || []).some((c) => c.toLowerCase().includes(q));
      return matchesDept && matchesSearch;
    });
  }, [doctors, department, search, deptLabel]);

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(
                "ডাক্তারের নাম, বিভাগ বা বিশেষত্ব খুঁজুন...",
                "Search doctor name, department, or specialty..."
              )}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <p className="text-xs font-semibold text-slate-500 shrink-0">
            {t(
              <>
                মোট{" "}
                <span className="text-[#0A1D37] font-bold">
                  {formatNum(doctors.length)}
                </span>{" "}
                জনের মধ্যে{" "}
                <span className="text-[#0A1D37] font-bold">
                  {formatNum(filtered.length)}
                </span>{" "}
                জন বিশেষজ্ঞ দেখানো হচ্ছে
              </>,
              <>
                Showing{" "}
                <span className="text-[#0A1D37] font-bold">
                  {formatNum(filtered.length)}
                </span>{" "}
                of {formatNum(doctors.length)} specialists
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {departments.map((dep) => (
            <button
              key={dep}
              type="button"
              onClick={() => setDepartment(dep)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                department === dep
                  ? "bg-[#0A1D37] text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-700"
              }`}
            >
              {deptLabel(dep)}
            </button>
          ))}
        </div>
      </div>

      {/* Doctors Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-slate-100">
          <p className="text-slate-600 font-medium">
            {t(
              "আপনার অনুসন্ধান অনুযায়ী কোনো বিশেষজ্ঞ চিকিৎসক পাওয়া যায়নি।",
              "No specialists matched your filter."
            )}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((doc) => (
            <article
              key={doc._id}
              className="group bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
            >
              <Link
                href={`/doctors/${doc._id}`}
                className="relative h-64 w-full bg-slate-100 overflow-hidden block"
              >
                <Image
                  src={doc.imageUrl}
                  alt={doc.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-xs font-semibold text-teal-700 shadow-xs">
                  {deptLabel(doc.department)}
                </div>
                <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-[#0A1D37]/90 text-white text-xs font-semibold inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {formatNum(doc.rating.toFixed(1))}
                </div>
              </Link>

              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-bold text-[#0A1D37] group-hover:text-teal-700 transition-colors">
                      <Link href={`/doctors/${doc._id}`}>{doc.name}</Link>
                    </h3>
                    <p className="text-sm font-medium text-teal-600 mt-0.5">
                      {doc.specialty}
                    </p>
                  </div>
                  {doc.consultationFee > 0 && (
                    <span className="text-sm font-bold text-[#0A1D37] bg-slate-100 px-2.5 py-1 rounded-lg shrink-0">
                      ৳{formatNum(doc.consultationFee)}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 mt-2.5 inline-flex items-start gap-1.5 line-clamp-2">
                  <Award className="w-3.5 h-3.5 text-sky-600 shrink-0 mt-0.5" />
                  <span>{doc.qualification}</span>
                </p>

                <div className="mt-3 space-y-1.5 text-xs text-slate-500 flex-1">
                  <p className="inline-flex items-start gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
                    <span>{doc.availability}</span>
                  </p>
                  <p className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                    <PhoneCall className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span>
                      {t("অ্যাপয়েন্টমেন্ট:", "Appointment:")} {doc.phone}
                    </span>
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2.5">
                  <Link
                    href={`/doctors/${doc._id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-[#0A1D37] text-[#0A1D37] hover:text-white text-xs font-semibold transition-colors"
                  >
                    <span>{t("বিস্তারিত", "See More")}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <Link
                    href={`/doctors/${doc._id}#book-doctor`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
                  >
                    <CalendarCheck className="w-3.5 h-3.5" />
                    <span>{t("বুক করুন", "Book Now")}</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
