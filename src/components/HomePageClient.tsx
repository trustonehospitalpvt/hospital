"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Ambulance,
  ArrowRight,
  ArrowUp,
  Award,
  CalendarCheck,
  CheckCircle2,
  Clock,
  HeartPulse,
  MessageSquareText,
  Microscope,
  PhoneCall,
  Quote,
  ShieldCheck,
  Star,
  Stethoscope,
  Users,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeroBanner from "@/components/HeroBanner";
import AppointmentForm from "@/components/AppointmentForm";
import LandingDoctorShowcase from "@/components/LandingDoctorShowcase";
import LandingFaq from "@/components/LandingFaq";
import { useLanguage } from "@/components/LanguageProvider";
import { HOSPITAL_LOCALIZED } from "@/lib/i18n";
import type {
  BlogPostDTO,
  DoctorDTO,
  HeroSlideDTO,
  ServiceDTO,
} from "@/types/hospil";

const QUICK_HIGHLIGHTS = [
  {
    icon: Ambulance,
    titleBn: "২৪/৭ জরুরি বিভাগ",
    titleEn: "24/7 Emergency Unit",
    descBn: "যেকোনো জরুরি পরিস্থিতিতে সার্বক্ষণিক চিকিৎসক ও অ্যাম্বুলেন্স সেবা।",
    descEn: "Round-the-clock doctors and ambulance support for any emergency.",
    bg: "bg-[#FBF6EE]",
    iconBg: "bg-amber-100 text-amber-700",
  },
  {
    icon: Stethoscope,
    titleBn: "১৮+ বিশেষজ্ঞ চিকিৎসক",
    titleEn: "18+ Specialist Doctors",
    descBn: "মেডিসিন, হৃদরোগ, নিউরো, শিশু, গাইনী ও সার্জারির শীর্ষ চিকিৎসকবৃন্দ।",
    descEn:
      "Leading specialists in Medicine, Cardiology, Neuro, Pediatrics, Gynecology & Surgery.",
    bg: "bg-[#EDF8F4]",
    iconBg: "bg-emerald-100 text-emerald-700",
  },
  {
    icon: MessageSquareText,
    titleBn: "তাৎক্ষণিক SMS বুকিং",
    titleEn: "Instant SMS Booking",
    descBn: "অনলাইনে বুক করলেই ডাক্তারের নাম, তারিখ ও সময়সহ সরাসরি SMS।",
    descEn:
      "Book online and receive an instant SMS with doctor, date, and time.",
    bg: "bg-[#F2F0FA]",
    iconBg: "bg-indigo-100 text-indigo-700",
  },
  {
    icon: Microscope,
    titleBn: "আধুনিক ডায়াগনস্টিক",
    titleEn: "Modern Diagnostics",
    descBn: "নির্ভুল প্যাথলজি, আল্ট্রাসনোগ্রাফি ও আধুনিক পরীক্ষা-নিরীক্ষার সুবিধা।",
    descEn:
      "Accurate pathology, ultrasonography, and modern laboratory testing.",
    bg: "bg-[#EEF4FF]",
    iconBg: "bg-blue-100 text-[#1D6CF6]",
  },
];

const PATIENT_AVATARS = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80",
  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=120&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80",
];

const TESTIMONIALS = [
  {
    nameBn: "নাজমুল হাসান",
    nameEn: "Nazmul Hasan",
    roleBn: "কার্ডিওলজি রোগী · মাইজদী",
    roleEn: "Cardiology Patient · Maizdee",
    quoteBn:
      "অনলাইনে সিরিয়াল দেওয়ার সাথে সাথে মোবাইলে ডাক্তারের নাম ও সময়সহ কনফার্মেশন SMS পেয়েছি। কোনো ঝামেলা ছাড়াই নির্ধারিত সময়ে ডাক্তার দেখাতে পেরেছি।",
    quoteEn:
      "Right after booking online, I received an SMS with the doctor’s name and time. I consulted on time without any hassle.",
  },
  {
    nameBn: "সালমা আক্তার",
    nameEn: "Salma Akter",
    roleBn: "গাইনী ও প্রসূতি বিভাগ · নোয়াখালী",
    roleEn: "Gynecology & Obstetrics · Noakhali",
    quoteBn:
      "ট্রাস্ট ওয়ান হাসপাতালের পরিবেশ খুবই পরিচ্ছন্ন এবং চিকিৎসক ও নার্সদের ব্যবহার অত্যন্ত আন্তরিক। সময়মতো রিপোর্ট ও সঠিক চিকিৎসা পেয়েছি।",
    quoteEn:
      "The environment at Trust One Hospital is very clean and the doctors and nurses are genuinely caring. Reports and treatment were timely.",
  },
  {
    nameBn: "কামরুল ইসলাম",
    nameEn: "Kamrul Islam",
    roleBn: "শিশুরোগ অভিভাবক · বেগমগঞ্জ",
    roleEn: "Pediatric Guardian · Begumganj",
    quoteBn:
      "বাচ্চার চিকিৎসার জন্য শিশু বিশেষজ্ঞের ডিটেইলস ও চেম্বার টাইম ওয়েবসাইটেই দেখে সরাসরি বুক করেছি। নোয়াখালীতে এমন আধুনিক সেবা সত্যিই প্রশংসনীয়।",
    quoteEn:
      "I checked the pediatrician’s profile and chamber schedule right on the website and booked directly. Such modern service in Noakhali is truly commendable.",
  },
];

const PROCESS_STEPS = [
  {
    stepNum: 1,
    stepBn: "০১",
    stepEn: "01",
    icon: Stethoscope,
    titleBn: "বিশেষজ্ঞ চিকিৎসক নির্বাচন",
    titleEn: "Choose a Specialist",
    descBn:
      "বিভাগ অনুযায়ী ১৮+ বিশেষজ্ঞ চিকিৎসকের যোগ্যতা, অভিজ্ঞতা ও চেম্বারের সময়সূচী দেখে আপনার পছন্দের ডাক্তার বেছে নিন।",
    descEn:
      "Browse 18+ specialists by department, review qualifications and chamber timings, and select your preferred doctor.",
  },
  {
    stepNum: 2,
    stepBn: "০২",
    stepEn: "02",
    icon: CalendarCheck,
    titleBn: "অনলাইনে সহজ বুকিং",
    titleEn: "Easy Online Booking",
    descBn:
      "রোগীর নাম, মোবাইল নম্বর, পছন্দসই তারিখ ও সময় দিয়ে মাত্র ৩০ সেকেন্ডে অ্যাপয়েন্টমেন্ট কনফার্ম করুন।",
    descEn:
      "Enter patient name, mobile number, preferred date and time slot to confirm your appointment in 30 seconds.",
  },
  {
    stepNum: 3,
    stepBn: "০৩",
    stepEn: "03",
    icon: MessageSquareText,
    titleBn: "সরাসরি SMS কনফার্মেশন",
    titleEn: "Instant SMS Confirmation",
    descBn:
      "বুকিং সম্পন্ন হলেই আপনার মোবাইলে ডাক্তারের নাম, তারিখ, সময় ও সিরিয়াল কোডসহ তাৎক্ষণিক SMS চলে যাবে।",
    descEn:
      "Receive an immediate SMS with the doctor’s name, appointment date, time slot, and serial code on your phone.",
  },
];

export default function HomePageClient({
  doctors,
  services,
  posts,
  slides,
}: {
  doctors: DoctorDTO[];
  services: ServiceDTO[];
  posts: BlogPostDTO[];
  slides: HeroSlideDTO[];
}) {
  const { lang, t, formatNum, deptLabel } = useLanguage();
  const info = HOSPITAL_LOCALIZED[lang];
  const uniqueDepartmentsCount = new Set(doctors.map((d) => d.department)).size;

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white">
      <Navbar />

      {/* SECTION 1: HERO BANNER */}
      <HeroBanner doctors={doctors} slides={slides} />

      {/* 4 SOFT PASTEL QUICK HIGHLIGHTS STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4 w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {QUICK_HIGHLIGHTS.map((item) => (
            <div
              key={item.titleEn}
              className={`${item.bg} rounded-2xl p-6 border border-black/5 flex items-start gap-4 transition-transform hover:-translate-y-0.5`}
            >
              <div
                className={`w-11 h-11 rounded-xl ${item.iconBg} flex items-center justify-center shrink-0`}
              >
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[#1E293B]">
                  {t(item.titleBn, item.titleEn)}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {t(item.descBn, item.descEn)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2: ABOUT US */}
      <section id="about" className="py-18 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* Left Doctor Team Photo + Floating Blue Rating Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden aspect-[4/4.4] bg-slate-100 shadow-lg">
                <Image
                  src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=1200&q=85"
                  alt={t(
                    "ট্রাস্ট ওয়ান হাসপাতালের চিকিৎসক দল",
                    "Trust One Hospital medical team"
                  )}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center"
                />

                {/* Floating Solid Royal Blue Rating Card */}
                <div className="absolute bottom-5 left-5 bg-[#1D6CF6] text-white rounded-2xl px-6 py-5 shadow-2xl shadow-blue-900/30 max-w-[220px]">
                  <p className="text-xs text-blue-100 leading-snug font-medium">
                    {t(
                      "রোগীদের মতামতের ভিত্তিতে ৫,০০০+ রিভিউ।",
                      "Based on 5,000+ verified patient reviews."
                    )}
                  </p>
                  <p className="text-4xl font-extrabold tracking-tight mt-2">
                    {t("৪.৯/৫", "4.9/5")}
                  </p>
                  <div className="flex items-center gap-1 mt-2 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Editorial About Content */}
            <div className="lg:col-span-7">
              <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
                {t("// আমাদের সম্পর্কে", "// ABOUT US")}
              </p>

              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-[#1E293B] leading-[1.18] mt-2.5">
                {t(
                  <>
                    যেখানে আন্তরিকতার সাথে
                    <br />
                    মিলিত হয় আধুনিক চিকিৎসা
                  </>,
                  <>
                    Where Compassion Meets
                    <br />
                    Modern Healthcare
                  </>
                )}
              </h2>

              {/* Soft Light Blue Highlight Quote Bar */}
              <div className="mt-6 rounded-lg bg-[#DBEAFE] px-5 py-3.5 text-[#1E293B] font-semibold text-sm sm:text-base">
                {t(
                  "“ট্রাস্ট ওয়ান শুধু একটি হাসপাতাল নয় — এটি সুস্থতার একটি বিশ্বস্ত ঠিকানা।”",
                  "“Trust One is not just a hospital — it is a trusted destination for healing.”"
                )}
              </div>

              {/* Indented Editorial Copy + Button + Avatar Stack + Big Blue Stats */}
              <div className="mt-6 lg:pl-14 space-y-7">
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-xl">
                  {t(
                    `আধুনিক চিকিৎসা প্রযুক্তি ও মানবিক সেবার সমন্বয়ে মাইজদী, নোয়াখালীতে প্রতিষ্ঠিত ${info.name}। আমাদের ${formatNum(doctors.length)}+ অভিজ্ঞ বিশেষজ্ঞ চিকিৎসক, আধুনিক ডায়াগনস্টিক সুবিধা এবং রোগী-বান্ধব পরিবেশ আমাদেরকে নোয়াখালীর অন্যতম বিশ্বস্ত স্বাস্থ্যসেবা কেন্দ্রে পরিণত করেছে। আমরা স্বচ্ছ, সাশ্রয়ী এবং মানসম্মত চিকিৎসায় বিশ্বাসী।`,
                    `Established in Maizdee, Noakhali, ${info.name} combines modern medical technology with compassionate care. Our ${formatNum(doctors.length)}+ experienced specialists, modern diagnostic facilities, and patient-friendly environment make us one of the most trusted healthcare centers in Noakhali.`
                  )}
                </p>

                {/* Outlined Button + Overlapping Avatars */}
                <div className="flex flex-wrap items-center gap-6">
                  <Link
                    href="/doctors"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 hover:border-[#1D6CF6] hover:text-[#1D6CF6] text-[#1E293B] font-semibold text-sm transition-colors"
                  >
                    <span>
                      {t("আমাদের সম্পর্কে আরও জানুন", "Learn More About Us")}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2.5">
                      {PATIENT_AVATARS.map((src, idx) => (
                        <div
                          key={idx}
                          className="relative w-10 h-10 rounded-full overflow-hidden ring-2 ring-white bg-slate-200"
                        >
                          <Image
                            src={src}
                            alt={t("সন্তুষ্ট রোগী", "Satisfied patient")}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        </div>
                      ))}
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-slate-500">
                      {t("১০,০০০+ রোগীর আস্থা", "Trusted by 10,000+ patients")}
                    </span>
                  </div>
                </div>

                {/* Big Blue Stats with Vertical Divider */}
                <div className="flex items-center gap-10 sm:gap-16 pt-2">
                  <div>
                    <p className="text-4xl sm:text-5xl font-extrabold text-[#1D6CF6]">
                      {t("৯৮%", "98%")}
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1.5">
                      {t("রোগীর সন্তুষ্টি", "Patient Satisfaction")}
                    </p>
                  </div>

                  <div className="h-14 w-px bg-slate-200" />

                  <div>
                    <p className="text-4xl sm:text-5xl font-extrabold text-[#1D6CF6]">
                      {formatNum(doctors.length)}+
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1.5">
                      {t("বিশেষজ্ঞ চিকিৎসক", "Specialist Doctors")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CLINICAL COUNTERS STRIP */}
      <section className="bg-[#0A1D37] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Stethoscope,
                value: `${formatNum(doctors.length)}+`,
                label: t("বিশেষজ্ঞ চিকিৎসক", "Specialist Doctors"),
                sub: t(
                  "অভিজ্ঞ ও নিবন্ধিত ডাক্তার",
                  "Experienced & registered doctors"
                ),
              },
              {
                icon: HeartPulse,
                value: `${formatNum(uniqueDepartmentsCount)}+`,
                label: t("চিকিৎসা বিভাগ", "Medical Departments"),
                sub: t("মাল্টি-স্পেশালিটি সেবা", "Multi-specialty care"),
              },
              {
                icon: Users,
                value: t("৪৫,০০০+", "45,000+"),
                label: t("সন্তুষ্ট রোগী", "Satisfied Patients"),
                sub: t(
                  "নোয়াখালী ও আশেপাশে আস্থা",
                  "Trusted across Noakhali"
                ),
              },
              {
                icon: MessageSquareText,
                value: t("সরাসরি", "Instant"),
                label: t("SMS কনফার্মেশন", "SMS Confirmation"),
                sub: t(
                  "ডাক্তার, তারিখ ও সময়সহ",
                  "With doctor, date & time"
                ),
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-3xl bg-white/5 border border-white/10 p-6 flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#1D6CF6]/25 text-blue-300 flex items-center justify-center shrink-0">
                  <stat.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-extrabold text-white">
                    {stat.value}
                  </p>
                  <p className="text-xs font-semibold text-blue-300 mt-0.5">
                    {stat.label}
                  </p>
                  <p className="text-[11px] text-slate-400">{stat.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SPECIALIST DOCTORS DIRECTORY SHOWCASE */}
      <section className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
              {t("// বিশেষজ্ঞ চিকিৎসকবৃন্দ", "// OUR SPECIALISTS")}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] mt-2">
              {t(
                "আমাদের অভিজ্ঞ ডাক্তারদের তালিকা",
                "Meet Our Experienced Doctors"
              )}
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-2xl">
              {t(
                <>
                  যেকোনো চিকিৎসকের <strong>বিস্তারিত</strong> বাটনে ক্লিক করে তাঁর
                  সম্পূর্ণ যোগ্যতা ও চেম্বারের সময় দেখুন এবং সরাসরি অ্যাপয়েন্টমেন্ট
                  বুক করুন।
                </>,
                <>
                  Click <strong>Details</strong> on any doctor to view full
                  qualifications and chamber timings, or book an appointment
                  directly.
                </>
              )}
            </p>
          </div>
          <Link
            href="/doctors"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-50 hover:bg-[#1D6CF6] text-[#1D6CF6] hover:text-white text-sm font-semibold transition-colors shrink-0"
          >
            <span>
              {t(
                `সকল ${formatNum(doctors.length)} জন ডাক্তার দেখুন`,
                `View All ${formatNum(doctors.length)} Doctors`
              )}
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <LandingDoctorShowcase doctors={doctors} />
      </section>

      {/* 3-STEP BOOKING & SMS PROCESS */}
      <section className="py-20 bg-[#F4F8FF] border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
              {t("// সহজ ৩টি ধাপ", "// 3 SIMPLE STEPS")}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] mt-2">
              {t(
                "কীভাবে সহজে অ্যাপয়েন্টমেন্ট বুক করবেন",
                "How to Book an Appointment Easily"
              )}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.stepNum}
                className="relative bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all"
              >
                <span className="absolute top-6 right-7 text-4xl font-black text-blue-50 select-none">
                  {t(item.stepBn, item.stepEn)}
                </span>
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#1D6CF6] flex items-center justify-center mb-5">
                  <item.icon className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-[#1E293B]">
                  {t(item.titleBn, item.titleEn)}
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {t(item.descBn, item.descEn)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SPECIALIZED MEDICAL SERVICES */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
              {t("// আমাদের সেবাসমূহ", "// OUR SERVICES")}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] mt-2">
              {t(
                "বিশেষায়িত চিকিৎসা ও ডায়াগনস্টিক সেবা",
                "Specialized Medical & Diagnostic Services"
              )}
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D6CF6] hover:text-[#1557D6]"
          >
            <span>{t("সকল সেবা দেখুন", "View All Services")}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {services.slice(0, 6).map((svc) => (
            <div
              key={svc._id}
              className="group bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                <Image
                  src={svc.imageUrl}
                  alt={svc.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-white/95 text-xs font-semibold text-[#1D6CF6]">
                  {deptLabel(svc.department)}
                </div>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-lg font-bold text-[#1E293B] group-hover:text-[#1D6CF6] transition-colors">
                  {svc.title}
                </h3>
                <p className="text-sm text-slate-600 mt-2 flex-1">
                  {svc.shortDescription}
                </p>
                <ul className="mt-4 space-y-1.5">
                  {svc.features.slice(0, 3).map((feat) => (
                    <li
                      key={feat}
                      className="text-xs text-slate-600 flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1D6CF6] shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/appointment?department=${encodeURIComponent(
                    svc.department
                  )}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#1D6CF6] hover:text-[#1557D6]"
                >
                  <span>{t("অ্যাপয়েন্টমেন্ট নিন", "Book Appointment")}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE US + DIRECT INSTANT-SMS APPOINTMENT FORM */}
      <section className="py-20 bg-[#F4F8FF] border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
                {t("// কেন ট্রাস্ট ওয়ান হাসপাতাল", "// WHY TRUST ONE HOSPITAL")}
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] leading-tight">
                {t(
                  "অনলাইন অ্যাপয়েন্টমেন্ট বুক করলেই সাথে সাথে SMS কনফার্মেশন",
                  "Instant SMS Confirmation with Every Online Booking"
                )}
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                {t(
                  "রোগী ও পরিবারের সুবিধার্থে আমাদের ডিজিটাল অ্যাপয়েন্টমেন্ট সিস্টেম সরাসরি ডাটাবেজ ও BulkSMSBD-এর সাথে যুক্ত। বুকিং সম্পন্ন হলেই ডাক্তারের নাম, তারিখ, সময় ও সিরিয়াল কোড SMS আকারে আপনার মোবাইলে চলে যাবে।",
                  "For the convenience of patients and families, our digital booking system connects directly to our database and BulkSMSBD. Once confirmed, the doctor’s name, date, time, and serial code are sent straight to your phone."
                )}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {[
                  {
                    icon: MessageSquareText,
                    titleBn: "তাৎক্ষণিক SMS নোটিফিকেশন",
                    titleEn: "Instant SMS Alerts",
                    descBn:
                      "ডাক্তারের নাম, তারিখ, সময় ও বুকিং কোড সরাসরি আপনার মোবাইলে।",
                    descEn:
                      "Doctor’s name, date, time, and booking code sent directly to your phone.",
                  },
                  {
                    icon: Award,
                    titleBn: "১৮+ শীর্ষ বিশেষজ্ঞ",
                    titleEn: "18+ Top Specialists",
                    descBn:
                      "ঢাকা, চট্টগ্রাম ও নোয়াখালী মেডিকেল কলেজের অভিজ্ঞ চিকিৎসকবৃন্দ।",
                    descEn:
                      "Experienced doctors from Dhaka, Chattogram & Noakhali medical colleges.",
                  },
                  {
                    icon: Clock,
                    titleBn: "সুনির্দিষ্ট চেম্বার সময়",
                    titleEn: "Clear Chamber Hours",
                    descBn:
                      "প্রতিটি ডাক্তারের নির্ধারিত দিন ও সময় দেখে সহজেই সিরিয়াল দিন।",
                    descEn:
                      "View each doctor’s scheduled days and hours before booking your serial.",
                  },
                  {
                    icon: ShieldCheck,
                    titleBn: "মানসম্মত ও নিরাপদ সেবা",
                    titleEn: "Quality & Safe Care",
                    descBn:
                      "আধুনিক যন্ত্রপাতি, পরিচ্ছন্ন পরিবেশ ও আন্তরিক রোগী সেবা।",
                    descEn:
                      "Modern equipment, hygienic environment, and compassionate patient care.",
                  },
                ].map((item) => (
                  <div
                    key={item.titleEn}
                    className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs"
                  >
                    <item.icon className="w-6 h-6 text-[#1D6CF6] mb-3" />
                    <h4 className="font-bold text-sm text-[#1E293B]">
                      {t(item.titleBn, item.titleEn)}
                    </h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {t(item.descBn, item.descEn)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div id="appointment" className="lg:col-span-6">
              <AppointmentForm doctors={doctors} />
            </div>
          </div>
        </div>
      </section>

      {/* PATIENT TESTIMONIALS */}
      <section className="py-20 bg-[#0A1D37] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold tracking-widest text-blue-400">
              {t("// রোগীদের মতামত", "// PATIENT TESTIMONIALS")}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-2">
              {t("রোগীদের আস্থা ও ভালোবাসা", "Trusted by Our Patients")}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <div
                key={item.nameEn}
                className="bg-white/5 border border-white/10 rounded-3xl p-7 space-y-4 flex flex-col"
              >
                <div className="flex items-center justify-between">
                  <Quote className="w-8 h-8 text-blue-400/70" />
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed flex-1">
                  “{t(item.quoteBn, item.quoteEn)}”
                </p>
                <div className="pt-3 border-t border-white/10">
                  <p className="font-bold text-sm text-white">
                    {t(item.nameBn, item.nameEn)}
                  </p>
                  <p className="text-xs text-blue-300">
                    {t(item.roleBn, item.roleEn)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-20 bg-[#F8FAFF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
                {t("// সাধারণ জিজ্ঞাসা", "// FREQUENTLY ASKED")}
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] leading-tight">
                {t(
                  "অ্যাপয়েন্টমেন্ট ও সেবা সংক্রান্ত প্রশ্নোত্তর",
                  "Questions About Appointments & Services"
                )}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t(
                  "অ্যাপয়েন্টমেন্ট বুকিং, SMS কনফার্মেশন, চেম্বারের সময়সূচী বা জরুরি যোগাযোগ সম্পর্কে সাধারণ প্রশ্নগুলোর উত্তর এখানে দেওয়া হলো।",
                  "Find answers to common questions about online booking, SMS confirmations, chamber timings, and emergency care."
                )}
              </p>

              <div className="rounded-3xl bg-[#0A1D37] text-white p-6 space-y-3">
                <p className="text-xs font-bold tracking-wider text-blue-400">
                  {t("সরাসরি কথা বলুন", "SPEAK WITH US DIRECTLY")}
                </p>
                <p className="text-lg font-extrabold">{info.name}</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {info.address}
                </p>
                <a
                  href="tel:01895613801"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D6CF6] hover:bg-[#1557D6] text-white font-bold text-xs transition-colors"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>
                    {t("কল করুন: 01895-613801", "Call: 01895-613801")}
                  </span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <LandingFaq />
            </div>
          </div>
        </div>
      </section>

      {/* LATEST HEALTH BLOG */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
              {t("// স্বাস্থ্য পরামর্শ", "// HEALTH ARTICLES")}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] mt-2">
              {t("সাম্প্রতিক স্বাস্থ্য নিবন্ধসমূহ", "Latest Health Articles")}
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D6CF6] hover:text-[#1557D6]"
          >
            <span>{t("সকল নিবন্ধ পড়ুন", "Read All Articles")}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {posts.slice(0, 3).map((post) => (
            <article
              key={post._id}
              className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-lg transition-all flex flex-col"
            >
              <div className="relative h-48 w-full bg-slate-100">
                <Image
                  src={post.imageUrl}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-xs font-semibold text-[#1D6CF6]">
                  {deptLabel(post.category)}
                </span>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <p className="text-xs text-slate-400">
                  {t("লিখেছেন:", "By:")} {post.author} · {post.readTime}
                </p>
                <h3 className="text-lg font-bold text-[#1E293B] mt-2">
                  {post.title}
                </h3>
                <p className="text-sm text-slate-600 mt-2 line-clamp-3 flex-1">
                  {post.excerpt}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* PRE-FOOTER EMERGENCY CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 w-full">
        <div className="rounded-[2rem] bg-gradient-to-r from-[#0A1D37] via-[#133875] to-[#1D6CF6] text-white p-8 sm:p-12 shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-blue-200">
              <Ambulance className="w-4 h-4" />
              {t(
                "আজই চিকিৎসা পরামর্শ প্রয়োজন?",
                "Need Medical Consultation Today?"
              )}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              {t(
                "আজই আপনার পছন্দের বিশেষজ্ঞ চিকিৎসকের অ্যাপয়েন্টমেন্ট বুক করুন",
                "Book an Appointment with Your Preferred Specialist Today"
              )}
            </h2>
            <p className="text-sm text-blue-100">
              {info.name} — {info.address}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="#appointment"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white hover:bg-blue-50 text-[#1D6CF6] font-bold text-sm transition-colors"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{t("অ্যাপয়েন্টমেন্ট বুক করুন", "Book Appointment")}</span>
            </a>
            <a
              href="tel:01895613801"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold text-sm border border-white/25 transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span>01895-613801</span>
            </a>
          </div>
        </div>
      </section>

      {/* Floating Scroll-to-Top Button */}
      <a
        href="#top"
        aria-label={t("উপরে যান", "Back to top")}
        className="fixed bottom-20 right-5 z-40 w-11 h-11 rounded-full bg-[#0A1D37]/90 hover:bg-[#1D6CF6] text-white shadow-lg flex items-center justify-center transition-all"
      >
        <ArrowUp className="w-5 h-5" />
      </a>

      <Footer />
    </div>
  );
}
