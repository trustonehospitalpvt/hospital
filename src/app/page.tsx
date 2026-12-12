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
import { getPublicHomeData } from "@/lib/data";
import { HOSPITAL_INFO } from "@/lib/seed";
import { getDeptBangla, toBanglaNumber } from "@/lib/bangla";

export const dynamic = "force-dynamic";

const QUICK_HIGHLIGHTS = [
  {
    icon: Ambulance,
    title: "২৪/৭ জরুরি বিভাগ",
    desc: "যেকোনো জরুরি পরিস্থিতিতে সার্বক্ষণিক চিকিৎসক ও অ্যাম্বুলেন্স সেবা।",
    bg: "bg-[#FBF6EE]",
    iconBg: "bg-amber-100 text-amber-700",
  },
  {
    icon: Stethoscope,
    title: "১৮+ বিশেষজ্ঞ চিকিৎসক",
    desc: "মেডিসিন, হৃদরোগ, নিউরো, শিশু, গাইনী ও সার্জারির শীর্ষ চিকিৎসকবৃন্দ।",
    bg: "bg-[#EDF8F4]",
    iconBg: "bg-emerald-100 text-emerald-700",
  },
  {
    icon: MessageSquareText,
    title: "তাৎক্ষণিক SMS বুকিং",
    desc: "অনলাইনে বুক করলেই ডাক্তারের নাম, তারিখ ও সময়সহ সরাসরি SMS।",
    bg: "bg-[#F2F0FA]",
    iconBg: "bg-indigo-100 text-indigo-700",
  },
  {
    icon: Microscope,
    title: "আধুনিক ডায়াগনস্টিক",
    desc: "নির্ভুল প্যাথলজি, আল্ট্রাসনোগ্রাফি ও আধুনিক পরীক্ষা-নিরীক্ষার সুবিধা।",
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
    name: "নাজমুল হাসান",
    role: "কার্ডিওলজি রোগী · মাইজদী",
    quote:
      "অনলাইনে সিরিয়াল দেওয়ার সাথে সাথে মোবাইলে ডাক্তারের নাম ও সময়সহ কনফার্মেশন SMS পেয়েছি। কোনো ঝামেলা ছাড়াই নির্ধারিত সময়ে ডাক্তার দেখাতে পেরেছি।",
  },
  {
    name: "সালমা আক্তার",
    role: "গাইনী ও প্রসূতি বিভাগ · নোয়াখালী",
    quote:
      "ট্রাস্ট ওয়ান হাসপাতালের পরিবেশ খুবই পরিচ্ছন্ন এবং চিকিৎসক ও নার্সদের ব্যবহার অত্যন্ত আন্তরিক। সময়মতো রিপোর্ট ও সঠিক চিকিৎসা পেয়েছি।",
  },
  {
    name: "কামরুল ইসলাম",
    role: "শিশুরোগ অভিভাবক · বেগমগঞ্জ",
    quote:
      "বাচ্চার চিকিৎসার জন্য শিশু বিশেষজ্ঞের ডিটেইলস ও চেম্বার টাইম ওয়েবসাইটেই দেখে সরাসরি বুক করেছি। নোয়াখালীতে এমন আধুনিক সেবা সত্যিই প্রশংসনীয়।",
  },
];

const PROCESS_STEPS = [
  {
    step: "০১",
    icon: Stethoscope,
    title: "বিশেষজ্ঞ চিকিৎসক নির্বাচন",
    desc: "বিভাগ অনুযায়ী ১৮+ বিশেষজ্ঞ চিকিৎসকের যোগ্যতা, অভিজ্ঞতা ও চেম্বারের সময়সূচী দেখে আপনার পছন্দের ডাক্তার বেছে নিন।",
  },
  {
    step: "০২",
    icon: CalendarCheck,
    title: "অনলাইনে সহজ বুকিং",
    desc: "রোগীর নাম, মোবাইল নম্বর, পছন্দসই তারিখ ও সময় দিয়ে মাত্র ৩০ সেকেন্ডে অ্যাপয়েন্টমেন্ট কনফার্ম করুন।",
  },
  {
    step: "০৩",
    icon: MessageSquareText,
    title: "সরাসরি SMS কনফার্মেশন",
    desc: "বুকিং সম্পন্ন হলেই আপনার মোবাইলে ডাক্তারের নাম, তারিখ, সময় ও সিরিয়াল কোডসহ তাৎক্ষণিক SMS চলে যাবে।",
  },
];

export default async function HomePage() {
  const { doctors, services, posts } = await getPublicHomeData();
  const uniqueDepartmentsCount = new Set(doctors.map((d) => d.department)).size;

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white">
      <Navbar />

      {/* SECTION 1: HOSPIL FULL-BLEED HERO BANNER WITH INSTANT BOOKING CARD (SCREENSHOT 1) */}
      <HeroBanner doctors={doctors} />

      {/* 4 SOFT PASTEL QUICK HIGHLIGHTS STRIP (BRIDGES HERO TO ABOUT US LIKE SCREENSHOT 2) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4 w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {QUICK_HIGHLIGHTS.map((item) => (
            <div
              key={item.title}
              className={`${item.bg} rounded-2xl p-6 border border-black/5 flex items-start gap-4 transition-transform hover:-translate-y-0.5`}
            >
              <div
                className={`w-11 h-11 rounded-xl ${item.iconBg} flex items-center justify-center shrink-0`}
              >
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[#1E293B]">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2: HOSPIL ABOUT US SECTION (EXACT SCREENSHOT 2 LAYOUT IN BANGLA) */}
      <section id="about" className="py-18 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            {/* Left Doctor Team Photo + Floating Blue 4.9/5 Rating Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden aspect-[4/4.4] bg-slate-100 shadow-lg">
                <Image
                  src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?auto=format&fit=crop&w=1200&q=85"
                  alt="ট্রাস্ট ওয়ান হাসপাতালের চিকিৎসক দল"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center"
                />

                {/* Floating Solid Royal Blue Rating Card (Bottom-Left) */}
                <div className="absolute bottom-5 left-5 bg-[#1D6CF6] text-white rounded-2xl px-6 py-5 shadow-2xl shadow-blue-900/30 max-w-[220px]">
                  <p className="text-xs text-blue-100 leading-snug font-medium">
                    রোগীদের মতামতের ভিত্তিতে ৫,০০০+ রিভিউ।
                  </p>
                  <p className="text-4xl font-extrabold tracking-tight mt-2">
                    ৪.৯/৫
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
                // আমাদের সম্পর্কে
              </p>

              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-[#1E293B] leading-[1.18] mt-2.5">
                যেখানে আন্তরিকতার সাথে
                <br />
                মিলিত হয় আধুনিক চিকিৎসা
              </h2>

              {/* Soft Light Blue Highlight Quote Bar */}
              <div className="mt-6 rounded-lg bg-[#DBEAFE] px-5 py-3.5 text-[#1E293B] font-semibold text-sm sm:text-base">
                “ট্রাস্ট ওয়ান শুধু একটি হাসপাতাল নয় — এটি সুস্থতার একটি বিশ্বস্ত
                ঠিকানা।”
              </div>

              {/* Indented Editorial Copy + Button + Avatar Stack + Big Blue Stats */}
              <div className="mt-6 lg:pl-14 space-y-7">
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-xl">
                  আধুনিক চিকিৎসা প্রযুক্তি ও মানবিক সেবার সমন্বয়ে মাইজদী,
                  নোয়াখালীতে প্রতিষ্ঠিত {HOSPITAL_INFO.name}। আমাদের{" "}
                  {toBanglaNumber(doctors.length)}+ অভিজ্ঞ বিশেষজ্ঞ চিকিৎসক,
                  আধুনিক ডায়াগনস্টিক সুবিধা এবং রোগী-বান্ধব পরিবেশ আমাদেরকে
                  নোয়াখালীর অন্যতম বিশ্বস্ত স্বাস্থ্যসেবা কেন্দ্রে পরিণত করেছে।
                  আমরা স্বচ্ছ, সাশ্রয়ী এবং মানসম্মত চিকিৎসায় বিশ্বাসী।
                </p>

                {/* Outlined Button + Overlapping Avatars */}
                <div className="flex flex-wrap items-center gap-6">
                  <Link
                    href="/doctors"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 hover:border-[#1D6CF6] hover:text-[#1D6CF6] text-[#1E293B] font-semibold text-sm transition-colors"
                  >
                    <span>আমাদের সম্পর্কে আরও জানুন</span>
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
                            alt="সন্তুষ্ট রোগী"
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        </div>
                      ))}
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-slate-500">
                      ১০,০০০+ রোগীর আস্থা
                    </span>
                  </div>
                </div>

                {/* Big Blue Stats with Vertical Divider */}
                <div className="flex items-center gap-10 sm:gap-16 pt-2">
                  <div>
                    <p className="text-4xl sm:text-5xl font-extrabold text-[#1D6CF6]">
                      ৯৮%
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1.5">
                      রোগীর সন্তুষ্টি
                    </p>
                  </div>

                  <div className="h-14 w-px bg-slate-200" />

                  <div>
                    <p className="text-4xl sm:text-5xl font-extrabold text-[#1D6CF6]">
                      {toBanglaNumber(doctors.length)}+
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1.5">
                      বিশেষজ্ঞ চিকিৎসক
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
                value: `${toBanglaNumber(doctors.length)}+`,
                label: "বিশেষজ্ঞ চিকিৎসক",
                sub: "অভিজ্ঞ ও নিবন্ধিত ডাক্তার",
              },
              {
                icon: HeartPulse,
                value: `${toBanglaNumber(uniqueDepartmentsCount)}+`,
                label: "চিকিৎসা বিভাগ",
                sub: "মাল্টি-স্পেশালিটি সেবা",
              },
              {
                icon: Users,
                value: "৪৫,০০০+",
                label: "সন্তুষ্ট রোগী",
                sub: "নোয়াখালী ও আশেপাশে আস্থা",
              },
              {
                icon: MessageSquareText,
                value: "সরাসরি",
                label: "SMS কনফার্মেশন",
                sub: "ডাক্তার, তারিখ ও সময়সহ",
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

      {/* SPECIALIST DOCTORS DIRECTORY SHOWCASE (ALL IN BANGLA) */}
      <section className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
              // বিশেষজ্ঞ চিকিৎসকবৃন্দ
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] mt-2">
              আমাদের অভিজ্ঞ ডাক্তারদের তালিকা
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-2xl">
              যেকোনো চিকিৎসকের <strong>বিস্তারিত</strong> বাটনে ক্লিক করে তাঁর
              সম্পূর্ণ যোগ্যতা ও চেম্বারের সময় দেখুন এবং সরাসরি অ্যাপয়েন্টমেন্ট
              বুক করুন।
            </p>
          </div>
          <Link
            href="/doctors"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-50 hover:bg-[#1D6CF6] text-[#1D6CF6] hover:text-white text-sm font-semibold transition-colors shrink-0"
          >
            <span>সকল {toBanglaNumber(doctors.length)} জন ডাক্তার দেখুন</span>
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
              // সহজ ৩টি ধাপ
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] mt-2">
              কীভাবে সহজে অ্যাপয়েন্টমেন্ট বুক করবেন
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="relative bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all"
              >
                <span className="absolute top-6 right-7 text-4xl font-black text-blue-50 select-none">
                  {item.step}
                </span>
                <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#1D6CF6] flex items-center justify-center mb-5">
                  <item.icon className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-[#1E293B]">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SPECIALIZED MEDICAL SERVICES (BANGLA) */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
              // আমাদের সেবাসমূহ
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] mt-2">
              বিশেষায়িত চিকিৎসা ও ডায়াগনস্টিক সেবা
            </h2>
          </div>
          <Link
            href="/services"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D6CF6] hover:text-[#1557D6]"
          >
            <span>সকল সেবা দেখুন</span>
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
                  {getDeptBangla(svc.department)}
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
                  <span>অ্যাপয়েন্টমেন্ট নিন</span>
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
                // কেন ট্রাস্ট ওয়ান হাসপাতাল
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] leading-tight">
                অনলাইন অ্যাপয়েন্টমেন্ট বুক করলেই সাথে সাথে SMS কনফার্মেশন
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                রোগী ও পরিবারের সুবিধার্থে আমাদের ডিজিটাল অ্যাপয়েন্টমেন্ট
                সিস্টেম সরাসরি ডাটাবেজ ও BulkSMSBD-এর সাথে যুক্ত। বুকিং সম্পন্ন
                হলেই ডাক্তারের নাম, তারিখ, সময় ও সিরিয়াল কোড SMS আকারে আপনার
                মোবাইলে চলে যাবে।
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {[
                  {
                    icon: MessageSquareText,
                    title: "তাৎক্ষণিক SMS নোটিফিকেশন",
                    desc: "ডাক্তারের নাম, তারিখ, সময় ও বুকিং কোড সরাসরি আপনার মোবাইলে।",
                  },
                  {
                    icon: Award,
                    title: "১৮+ শীর্ষ বিশেষজ্ঞ",
                    desc: "ঢাকা, চট্টগ্রাম ও নোয়াখালী মেডিকেল কলেজের অভিজ্ঞ চিকিৎসকবৃন্দ।",
                  },
                  {
                    icon: Clock,
                    title: "সুনির্দিষ্ট চেম্বার সময়",
                    desc: "প্রতিটি ডাক্তারের নির্ধারিত দিন ও সময় দেখে সহজেই সিরিয়াল দিন।",
                  },
                  {
                    icon: ShieldCheck,
                    title: "মানসম্মত ও নিরাপদ সেবা",
                    desc: "আধুনিক যন্ত্রপাতি, পরিচ্ছন্ন পরিবেশ ও আন্তরিক রোগী সেবা।",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs"
                  >
                    <item.icon className="w-6 h-6 text-[#1D6CF6] mb-3" />
                    <h4 className="font-bold text-sm text-[#1E293B]">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {item.desc}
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
              // রোগীদের মতামত
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-2">
              রোগীদের আস্থা ও ভালোবাসা
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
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
                  “{t.quote}”
                </p>
                <div className="pt-3 border-t border-white/10">
                  <p className="font-bold text-sm text-white">{t.name}</p>
                  <p className="text-xs text-blue-300">{t.role}</p>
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
                // সাধারণ জিজ্ঞাসা
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] leading-tight">
                অ্যাপয়েন্টমেন্ট ও সেবা সংক্রান্ত প্রশ্নোত্তর
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                অ্যাপয়েন্টমেন্ট বুকিং, SMS কনফার্মেশন, চেম্বারের সময়সূচী বা
                জরুরি যোগাযোগ সম্পর্কে সাধারণ প্রশ্নগুলোর উত্তর এখানে দেওয়া হলো।
              </p>

              <div className="rounded-3xl bg-[#0A1D37] text-white p-6 space-y-3">
                <p className="text-xs font-bold tracking-wider text-blue-400">
                  সরাসরি কথা বলুন
                </p>
                <p className="text-lg font-extrabold">{HOSPITAL_INFO.name}</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {HOSPITAL_INFO.address}
                </p>
                <a
                  href="tel:01895613801"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D6CF6] hover:bg-[#1557D6] text-white font-bold text-xs transition-colors"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>কল করুন: 01895-613801</span>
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
              // স্বাস্থ্য পরামর্শ
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] mt-2">
              সাম্প্রতিক স্বাস্থ্য নিবন্ধসমূহ
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D6CF6] hover:text-[#1557D6]"
          >
            <span>সকল নিবন্ধ পড়ুন</span>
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
                  {getDeptBangla(post.category)}
                </span>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <p className="text-xs text-slate-400">
                  লিখেছেন: {post.author} · {post.readTime}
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
              আজই চিকিৎসা পরামর্শ প্রয়োজন?
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              আজই আপনার পছন্দের বিশেষজ্ঞ চিকিৎসকের অ্যাপয়েন্টমেন্ট বুক করুন
            </h2>
            <p className="text-sm text-blue-100">
              {HOSPITAL_INFO.name} — {HOSPITAL_INFO.address}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="#appointment"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white hover:bg-blue-50 text-[#1D6CF6] font-bold text-sm transition-colors"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>অ্যাপয়েন্টমেন্ট বুক করুন</span>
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

      {/* Floating Scroll-to-Top Button (Positioned cleanly above AI Chat button) */}
      <a
        href="#top"
        aria-label="উপরে যান"
        className="fixed bottom-20 right-5 z-40 w-11 h-11 rounded-full bg-[#0A1D37]/90 hover:bg-[#1D6CF6] text-white shadow-lg flex items-center justify-center transition-all"
      >
        <ArrowUp className="w-5 h-5" />
      </a>

      <Footer />
    </div>
  );
}
