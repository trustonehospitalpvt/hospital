"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Stethoscope } from "lucide-react";
import type { DoctorDTO } from "@/types/hospil";
import { getDeptBangla, toBanglaNumber } from "@/lib/bangla";

const HERO_SLIDES = [
  {
    eyebrow: "বিশ্বস্ত স্বাস্থ্যসেবা · মাইজদী, নোয়াখালী",
    titleLine1: "আপনার সুস্থতাই",
    titleLine2: "ট্রাস্ট ওয়ানের অগ্রাধিকার।",
    subtitle:
      "আন্তরিকতায় আধুনিক চিকিৎসা সেবা। ২৪/৭ জরুরি বিভাগ • বিশেষজ্ঞ চিকিৎসক • আধুনিক সুবিধা",
    visitingHours: " সবসমায় : সকাল ০৮:০০ – রাত ৯০:০০",
    bgImage:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1600&q=85",
  },
  {
    eyebrow: "সরাসরি SMS কনফার্মেশন সুবিধা",
    titleLine1: "অনলাইনে সিরিয়াল দিন,",
    titleLine2: "সাথে সাথে SMS পান।",
    subtitle:
      "বুকিং সম্পন্ন হলেই ডাক্তারের নাম, তারিখ, সময় ও সিরিয়াল কোড সরাসরি আপনার মোবাইলে পৌঁছে যাবে।",
    visitingHours: "অ্যাপয়েন্টমেন্ট হটলাইন: +880 1895 613 801",
    bgImage:
      "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=1600&q=85",
  },
  {
    eyebrow: "অভিজ্ঞ বিশেষজ্ঞ চিকিৎসক",
    titleLine1: "এক ছাদের নিচে",
    titleLine2: "সম্পূর্ণ বিশেষজ্ঞ সেবা।",
    subtitle:
      "মেডিসিন, হৃদরোগ, নিউরো, শিশু, গাইনী, অর্থোপেডিক্স, ইউরোলজি, ইএনটি ও সার্জারি বিশেষজ্ঞ।",
    visitingHours: "জরুরি বিভাগ: ২৪ ঘণ্টা খোলা",
    bgImage:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1600&q=85",
  },
];

export default function HeroBanner({ doctors }: { doctors: DoctorDTO[] }) {
  const router = useRouter();
  const [slideIndex, setSlideIndex] = useState(0);
  const [department, setDepartment] = useState("");
  const [date, setDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split("T")[0]
  );

  const departments = useMemo(
    () => Array.from(new Set(doctors.map((d) => d.department).filter(Boolean))),
    [doctors]
  );

  const slide = HERO_SLIDES[slideIndex];

  function handlePrev() {
    setSlideIndex((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  }

  function handleNext() {
    setSlideIndex((prev) => (prev === HERO_SLIDES.length - 1 ? 0 : prev + 1));
  }

  function handleCheckAvailability(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (department) params.set("department", department);
    if (date) params.set("date", date);
    const qs = params.toString();
    router.push(qs ? `/appointment?${qs}` : "/appointment");
  }

  return (
    <section className="relative overflow-hidden bg-[#EBF3FF] min-h-[560px] lg:min-h-[630px] flex items-center">
      {/* Full-bleed Background Medical Image */}
      <div className="absolute inset-0">
        <Image
          src={slide.bgImage}
          alt={slide.titleLine1}
          fill
          priority
          sizes="100vw"
          className="object-cover object-top lg:object-[72%_18%] transition-all duration-700"
        />
        {/* Crisp Hospil Light-Blue Left-to-Right Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#EEF5FF]/96 via-[#EEF5FF]/82 to-[#EEF5FF]/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#EEF5FF]/60 via-transparent to-transparent lg:hidden" />
      </div>

      {/* Main Hero Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end lg:items-center">
          {/* Left Hero Copy (Matches Screenshot 1) */}
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs sm:text-sm font-bold tracking-wider text-[#1D6CF6]">
              {slide.eyebrow}
            </p>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold text-[#1E293B] tracking-tight leading-[1.14]">
              <span className="block">{slide.titleLine1}</span>
              <span className="block">{slide.titleLine2}</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed font-medium">
              {slide.subtitle}
            </p>

            {/* CTA Button + Visiting Hours Inline */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-3">
              <Link
                href="/doctors"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#1D6CF6] hover:bg-[#1557D6] text-white font-semibold text-sm shadow-lg shadow-blue-600/25 transition-all"
              >
                <Stethoscope className="w-4 h-4" />
                <span>ডাক্তার খুঁজুন</span>
              </Link>

              <p className="text-xs sm:text-sm text-slate-700">
                <strong className="font-bold text-[#1E293B]">
                  রোগী দেখার সময়:{" "}
                </strong>
                <span>{slide.visitingHours}</span>
              </p>
            </div>
          </div>

          {/* Right Floating Glassmorphic Instant Booking Widget + Slider Controls */}
          <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-end">
            <form
              onSubmit={handleCheckAvailability}
              className="w-full max-w-[290px] rounded-2xl bg-white/75 backdrop-blur-md border border-white/90 shadow-2xl shadow-[#0A1D37]/15 p-5 space-y-3.5"
            >
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#1D6CF6]" />
                <span className="text-sm font-bold text-[#1D6CF6]">
                  তাৎক্ষণিক বুকিং
                </span>
              </div>

              <div className="bg-white rounded-xl px-3.5 py-2.5 border border-slate-200/80 shadow-2xs">
                <label className="block text-[11px] font-medium text-slate-500 mb-0.5">
                  বিভাগ / বিশেষত্ব
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full text-sm font-semibold text-[#1E293B] bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value="">বিভাগ নির্বাচন করুন</option>
                  {departments.map((dep) => (
                    <option key={dep} value={dep}>
                      {getDeptBangla(dep)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-white rounded-xl px-3.5 py-2.5 border border-slate-200/80 shadow-2xs">
                <label className="block text-[11px] font-medium text-slate-500 mb-0.5">
                  পছন্দসই তারিখ
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-sm font-semibold text-[#1E293B] bg-transparent focus:outline-none cursor-pointer"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-lg bg-[#1D6CF6] hover:bg-[#1557D6] text-white font-semibold text-sm shadow-md shadow-blue-600/25 transition-all cursor-pointer"
              >
                সময়সূচী দেখুন
              </button>
            </form>

            {/* Bottom-Right Slide Pagination (← ১ / ৩ →) */}
            <div className="mt-6 flex items-center gap-4">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="পূর্ববর্তী স্লাইড"
                className="w-10 h-10 rounded-full bg-white/90 hover:bg-[#1D6CF6] text-[#1E293B] hover:text-white shadow-md flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="text-sm font-bold text-[#1E293B] select-none">
                <span className="text-xl font-extrabold">
                  {toBanglaNumber(slideIndex + 1)}
                </span>{" "}
                <span className="text-slate-500 font-medium">
                  / {toBanglaNumber(HERO_SLIDES.length)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleNext}
                aria-label="পরবর্তী স্লাইড"
                className="w-10 h-10 rounded-full bg-white/90 hover:bg-[#1D6CF6] text-[#1E293B] hover:text-white shadow-md flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
