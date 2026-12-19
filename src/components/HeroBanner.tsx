"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Stethoscope } from "lucide-react";
import type { DoctorDTO, HeroSlideDTO } from "@/types/hospil";
import { useLanguage } from "@/components/LanguageProvider";

const DEFAULT_SLIDES = [
  {
    eyebrowBn: "বিশ্বস্ত স্বাস্থ্যসেবা · মাইজদী, নোয়াখালী",
    eyebrowEn: "Trusted Healthcare · Maizdee, Noakhali",
    titleLine1Bn: "আপনার সুস্থতাই",
    titleLine1En: "Your Health Is",
    titleLine2Bn: "ট্রাস্ট ওয়ানের অগ্রাধিকার।",
    titleLine2En: "Trust One’s Priority.",
    subtitleBn:
      "আন্তরিকতায় আধুনিক চিকিৎসা সেবা। ২৪/৭ জরুরি বিভাগ • বিশেষজ্ঞ চিকিৎসক • আধুনিক সুবিধা",
    subtitleEn:
      "Compassionate modern healthcare. 24/7 Emergency • Specialist Doctors • Modern Facilities",
    visitingHoursBn: "সবসময়: সকাল ০৮:০০ – রাত ১০:০০",
    visitingHoursEn: "Daily: 8:00 AM – 10:00 PM",
    ctaLabelBn: "ডাক্তার খুঁজুন",
    ctaLabelEn: "Find a Doctor",
    ctaHref: "/doctors",
    imageUrl:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1600&q=85",
  },
  {
    eyebrowBn: "সরাসরি SMS কনফার্মেশন সুবিধা",
    eyebrowEn: "Instant SMS Confirmation",
    titleLine1Bn: "অনলাইনে সিরিয়াল দিন,",
    titleLine1En: "Book Online Today,",
    titleLine2Bn: "সাথে সাথে SMS পান।",
    titleLine2En: "Get Instant SMS.",
    subtitleBn:
      "বুকিং সম্পন্ন হলেই ডাক্তারের নাম, তারিখ, সময় ও সিরিয়াল কোড সরাসরি আপনার মোবাইলে পৌঁছে যাবে।",
    subtitleEn:
      "Receive the doctor’s name, date, time slot, and booking code straight to your phone as soon as you book.",
    visitingHoursBn: "অ্যাপয়েন্টমেন্ট হটলাইন: +880 1895 613 801",
    visitingHoursEn: "Appointment Hotline: +880 1895 613 801",
    ctaLabelBn: "ডাক্তার খুঁজুন",
    ctaLabelEn: "Find a Doctor",
    ctaHref: "/doctors",
    imageUrl:
      "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=1600&q=85",
  },
  {
    eyebrowBn: "অভিজ্ঞ বিশেষজ্ঞ চিকিৎসক",
    eyebrowEn: "Experienced Specialists",
    titleLine1Bn: "এক ছাদের নিচে",
    titleLine1En: "Complete Specialist",
    titleLine2Bn: "সম্পূর্ণ বিশেষজ্ঞ সেবা।",
    titleLine2En: "Care Under One Roof.",
    subtitleBn:
      "মেডিসিন, হৃদরোগ, নিউরো, শিশু, গাইনী, অর্থোপেডিক্স, ইউরোলজি, ইএনটি ও সার্জারি বিশেষজ্ঞ।",
    subtitleEn:
      "Medicine, Cardiology, Neurology, Pediatrics, Gynecology, Orthopedics, Urology, ENT & Surgery specialists.",
    visitingHoursBn: "জরুরি বিভাগ: ২৪ ঘণ্টা খোলা",
    visitingHoursEn: "Emergency Department: Open 24 Hours",
    ctaLabelBn: "ডাক্তার খুঁজুন",
    ctaLabelEn: "Find a Doctor",
    ctaHref: "/doctors",
    imageUrl:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1600&q=85",
  },
];

export default function HeroBanner({
  doctors,
  slides,
}: {
  doctors: DoctorDTO[];
  slides?: HeroSlideDTO[];
}) {
  const router = useRouter();
  const { t, formatNum, deptLabel } = useLanguage();

  const heroSlides = useMemo(() => {
    if (slides && slides.length > 0) {
      return slides.map((s) => ({
        eyebrowBn: s.eyebrowBn || "",
        eyebrowEn: s.eyebrowEn || s.eyebrowBn || "",
        titleLine1Bn: s.titleLine1Bn,
        titleLine1En: s.titleLine1En || s.titleLine1Bn,
        titleLine2Bn: s.titleLine2Bn || "",
        titleLine2En: s.titleLine2En || s.titleLine2Bn || "",
        subtitleBn: s.subtitleBn || "",
        subtitleEn: s.subtitleEn || s.subtitleBn || "",
        visitingHoursBn: s.visitingHoursBn || "",
        visitingHoursEn: s.visitingHoursEn || s.visitingHoursBn || "",
        ctaLabelBn: s.ctaLabelBn || "ডাক্তার খুঁজুন",
        ctaLabelEn: s.ctaLabelEn || "Find a Doctor",
        ctaHref: s.ctaHref || "/doctors",
        imageUrl: s.imageUrl,
      }));
    }
    return DEFAULT_SLIDES;
  }, [slides]);

  const [slideIndex, setSlideIndex] = useState(0);
  const [department, setDepartment] = useState("");
  const [date, setDate] = useState(
    new Date(Date.now() + 86400000).toISOString().split("T")[0]
  );

  const departments = useMemo(
    () => Array.from(new Set(doctors.map((d) => d.department).filter(Boolean))),
    [doctors]
  );

  const safeIndex = slideIndex % heroSlides.length;
  const slide = heroSlides[safeIndex];

  function handlePrev() {
    setSlideIndex((prev) => (prev === 0 ? heroSlides.length - 1 : prev - 1));
  }

  function handleNext() {
    setSlideIndex((prev) => (prev === heroSlides.length - 1 ? 0 : prev + 1));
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
          src={slide.imageUrl}
          alt={t(slide.titleLine1Bn, slide.titleLine1En)}
          fill
          priority
          sizes="100vw"
          className="object-cover object-top lg:object-[72%_18%] transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#EEF5FF]/96 via-[#EEF5FF]/82 to-[#EEF5FF]/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#EEF5FF]/60 via-transparent to-transparent lg:hidden" />
      </div>

      {/* Main Hero Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end lg:items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 space-y-5">
            {(slide.eyebrowBn || slide.eyebrowEn) && (
              <p className="text-xs sm:text-sm font-bold tracking-wider text-[#1D6CF6]">
                {t(slide.eyebrowBn, slide.eyebrowEn)}
              </p>
            )}

            <h1 className="text-4xl sm:text-5xl lg:text-[3.75rem] font-extrabold text-[#1E293B] tracking-tight leading-[1.14]">
              <span className="block">
                {t(slide.titleLine1Bn, slide.titleLine1En)}
              </span>
              {(slide.titleLine2Bn || slide.titleLine2En) && (
                <span className="block">
                  {t(slide.titleLine2Bn, slide.titleLine2En)}
                </span>
              )}
            </h1>

            {(slide.subtitleBn || slide.subtitleEn) && (
              <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed font-medium">
                {t(slide.subtitleBn, slide.subtitleEn)}
              </p>
            )}

            {/* CTA Button + Visiting Hours Inline */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-3">
              <Link
                href={slide.ctaHref || "/doctors"}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#1D6CF6] hover:bg-[#1557D6] text-white font-semibold text-sm shadow-lg shadow-blue-600/25 transition-all"
              >
                <Stethoscope className="w-4 h-4" />
                <span>{t(slide.ctaLabelBn, slide.ctaLabelEn)}</span>
              </Link>

              {(slide.visitingHoursBn || slide.visitingHoursEn) && (
                <p className="text-xs sm:text-sm text-slate-700">
                  <strong className="font-bold text-[#1E293B]">
                    {t("রোগী দেখার সময়: ", "Visiting Hours: ")}
                  </strong>
                  <span>{t(slide.visitingHoursBn, slide.visitingHoursEn)}</span>
                </p>
              )}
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
                  {t("তাৎক্ষণিক বুকিং", "Quick Booking")}
                </span>
              </div>

              <div className="bg-white rounded-xl px-3.5 py-2.5 border border-slate-200/80 shadow-2xs">
                <label className="block text-[11px] font-medium text-slate-500 mb-0.5">
                  {t("বিভাগ / বিশেষত্ব", "Department / Specialty")}
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full text-sm font-semibold text-[#1E293B] bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value="">
                    {t("বিভাগ নির্বাচন করুন", "Select Department")}
                  </option>
                  {departments.map((dep) => (
                    <option key={dep} value={dep}>
                      {deptLabel(dep)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-white rounded-xl px-3.5 py-2.5 border border-slate-200/80 shadow-2xs">
                <label className="block text-[11px] font-medium text-slate-500 mb-0.5">
                  {t("পছন্দসই তারিখ", "Preferred Date")}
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
                {t("সময়সূচী দেখুন", "Check Availability")}
              </button>
            </form>

            {/* Bottom-Right Slide Pagination */}
            <div className="mt-6 flex items-center gap-4">
              <button
                type="button"
                onClick={handlePrev}
                aria-label={t("পূর্ববর্তী স্লাইড", "Previous slide")}
                className="w-10 h-10 rounded-full bg-white/90 hover:bg-[#1D6CF6] text-[#1E293B] hover:text-white shadow-md flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="text-sm font-bold text-[#1E293B] select-none">
                <span className="text-xl font-extrabold">
                  {formatNum(safeIndex + 1)}
                </span>{" "}
                <span className="text-slate-500 font-medium">
                  / {formatNum(heroSlides.length)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleNext}
                aria-label={t("পরবর্তী স্লাইড", "Next slide")}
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
