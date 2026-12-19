"use client";

import Link from "next/link";
import {
  Ambulance,
  ArrowRight,
  Ban,
  CameraOff,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/components/LanguageProvider";
import { HOSPITAL_LOCALIZED } from "@/lib/i18n";

const RULES = [
  {
    icon: Clock,
    color: "bg-blue-50 text-[#1D6CF6]",
    titleBn: "১. ওপিডি সময়সূচী ও সিরিয়াল শৃঙ্খলা",
    titleEn: "1. OPD Hours & Serial Discipline",
    pointsBn: [
      "নির্ধারিত চেম্বার সময়ের কমপক্ষে ১৫ মিনিট পূর্বে হাসপাতালে উপস্থিত থাকার অনুরোধ করা হচ্ছে।",
      "অনলাইন বুকিংয়ের SMS কোডটি রিসেপশনে প্রদর্শন করুন।",
      "যথাযথ সিরিয়াল অনুযায়ী রোগী দেখা হয়; তবে মুমূর্ষু বা জরুরি রোগীকে অগ্রাধিকার দেওয়া হবে।",
    ],
    pointsEn: [
      "Please arrive at least 15 minutes before your scheduled chamber time.",
      "Present your online booking SMS code at the reception desk.",
      "Consultations follow serial order, except for critical emergency patients who receive priority.",
    ],
  },
  {
    icon: Users,
    color: "bg-emerald-50 text-emerald-700",
    titleBn: "২. রোগী ও স্বজনদের আচরণবিধি",
    titleEn: "2. Patient & Attendant Conduct",
    pointsBn: [
      "চিকিৎসক, নার্স, ল্যাব টেকনোলজিস্ট ও সকল স্টাফের সাথে শালীন ও সম্মানজনক আচরণ বজায় রাখুন।",
      "চিকিৎসকের চেম্বারে বা ওয়ার্ডে অপ্রয়োজনীয় ভিড় এড়িয়ে চলুন (প্রতি রোগীর সাথে সর্বোচ্চ ১–২ জন স্বজন)।",
      "হাসপাতাল চত্বরে উচ্চস্বরে কথা বলা বা বিশৃঙ্খলা সৃষ্টি করা সম্পূর্ণ নিষিদ্ধ।",
    ],
    pointsEn: [
      "Maintain respectful behavior toward doctors, nurses, lab technicians, and all hospital staff.",
      "Avoid overcrowding inside chambers or wards (maximum 1–2 attendants per patient).",
      "Loud conversations or disruptive behavior inside hospital premises are strictly prohibited.",
    ],
  },
  {
    icon: Ambulance,
    color: "bg-rose-50 text-rose-600",
    titleBn: "৩. জরুরি বিভাগ (২৪/৭) সংক্রান্ত নিয়ম",
    titleEn: "3. Emergency Department (24/7) Rules",
    pointsBn: [
      "দুর্ঘটনা, বুকে ব্যথা, শ্বাসকষ্ট বা অজ্ঞান হওয়ার মতো জরুরি ক্ষেত্রে সরাসরি জরুরি বিভাগে আসুন।",
      "জরুরি চিকিৎসার ক্ষেত্রে অনলাইন সিরিয়ালের প্রয়োজন নেই।",
      "অ্যাম্বুলেন্স ও তাৎক্ষণিক সহায়তার জন্য 01895-613801 নম্বরে কল করুন।",
    ],
    pointsEn: [
      "For trauma, severe chest pain, breathing distress, or unconsciousness, proceed directly to Emergency.",
      "Online booking is not required for emergency care.",
      "Call 01895-613801 immediately for ambulance dispatch or urgent assistance.",
    ],
  },
  {
    icon: Sparkles,
    color: "bg-teal-50 text-teal-700",
    titleBn: "৪. পরিচ্ছন্নতা ও ধূমপানমুক্ত ক্যাম্পাস",
    titleEn: "4. Hygiene & Smoke-Free Campus",
    pointsBn: [
      "ট্রাস্ট ওয়ান হাসপাতাল সম্পূর্ণ ধূমপান, তামাক ও মাদকমুক্ত এলাকা।",
      "ময়লা-আবর্জনা নির্ধারিত ডাস্টবিনে ফেলুন এবং হাসপাতালের পরিচ্ছন্নতা বজায় রাখুন।",
      "সংক্রমণ প্রতিরোধে ওয়ার্ড ও আইসিইউ এলাকায় প্রবেশের আগে হাত স্যানিটাইজ করুন।",
    ],
    pointsEn: [
      "Trust One Hospital is strictly a smoke-free, tobacco-free, and drug-free campus.",
      "Dispose of waste only in designated bins to help maintain a hygienic environment.",
      "Sanitize hands before entering patient wards, neonatal areas, or diagnostic units.",
    ],
  },
  {
    icon: CameraOff,
    color: "bg-indigo-50 text-indigo-700",
    titleBn: "৫. মোবাইল ফোন, ছবি তোলা ও গোপনীয়তা",
    titleEn: "5. Mobile Phones, Photography & Privacy",
    pointsBn: [
      "হাসপাতাল চত্বরে মোবাইল ফোন সাইলেন্ট মোডে রাখুন।",
      "অন্য রোগী, চিকিৎসক বা হাসপাতালের অভ্যন্তরের ছবি/ভিডিও অনুমতি ছাড়া ধারণ করা নিষিদ্ধ।",
      "রোগীর চিকিৎসা সংক্রান্ত গোপনীয় তথ্য সর্বদা সুরক্ষিত রাখা হয়।",
    ],
    pointsEn: [
      "Keep mobile phones on silent mode inside hospital corridors and chambers.",
      "Photography or video recording of other patients, doctors, or staff without permission is prohibited.",
      "Patient medical records and privacy are strictly protected.",
    ],
  },
  {
    icon: FileCheck2,
    color: "bg-amber-50 text-amber-700",
    titleBn: "৬. ডায়াগনস্টিক ও ল্যাব রিপোর্ট নীতি",
    titleEn: "6. Diagnostic & Lab Report Guidelines",
    pointsBn: [
      "পরীক্ষার রশিদ দেখিয়ে নির্ধারিত সময় অনুযায়ী রিপোর্ট সংগ্রহ করুন।",
      "রক্ত বা অন্যান্য নমুনা দেওয়ার আগে চিকিৎসক বা ল্যাব কর্মীর নির্দেশনা (যেমন খালি পেট) অনুসরণ করুন।",
      "রিপোর্ট হারিয়ে গেলে রিসেপশনে মূল রশিদ বা মোবাইল নম্বর দিয়ে পুনঃপ্রিন্টের জন্য যোগাযোগ করুন।",
    ],
    pointsEn: [
      "Present the payment receipt to collect diagnostic reports at the scheduled time.",
      "Follow fasting or preparation instructions advised by your doctor or lab technician before sample collection.",
      "If a report is misplaced, contact reception with your receipt or registered mobile number for a duplicate copy.",
    ],
  },
  {
    icon: ClipboardCheck,
    color: "bg-sky-50 text-sky-700",
    titleBn: "৭. ভর্তি, ছুটি ও বিলিং নির্দেশিকা",
    titleEn: "7. Admission, Discharge & Billing",
    pointsBn: [
      "ভর্তি ও ছুটির সময় রিসেপশন থেকে সকল প্রয়োজনীয় কাগজপত্র ও বিল যাচাই করে নিন।",
      "রোগীর পূর্বের প্রেসক্রিপশন, পরীক্ষার রিপোর্ট ও ওষুধের তালিকা সাথে রাখুন।",
      "অন্য কোনো বহিরাগত দালাল বা অননুমোদিত ব্যক্তির সাথে আর্থিক লেনদেন করবেন না।",
    ],
    pointsEn: [
      "Verify all medical documents and official receipts at reception during admission and discharge.",
      "Always bring previous prescriptions, lab reports, and current medication lists.",
      "Do not engage in financial transactions with unauthorized middlemen; pay only at the official hospital counter.",
    ],
  },
  {
    icon: Ban,
    color: "bg-slate-100 text-slate-700",
    titleBn: "৮. নিরাপত্তা ও ব্যক্তিগত মালামাল",
    titleEn: "8. Safety & Personal Belongings",
    pointsBn: [
      "অতিরিক্ত নগদ টাকা, স্বর্ণালঙ্কার বা মূল্যবান সামগ্রী নিজ দায়িত্বে সংরক্ষণ করুন।",
      "হাসপাতাল চত্বরে যেকোনো সন্দেহজনক ব্যক্তি বা ঘটনা দেখলে তাৎক্ষণিকভাবে সিকিউরিটি বা রিসেপশনে জানান।",
      "নিয়ম ভঙ্গের ক্ষেত্রে কর্তৃপক্ষ প্রয়োজনীয় ব্যবস্থা গ্রহণ করার অধিকার সংরক্ষণ করে।",
    ],
    pointsEn: [
      "Please safeguard cash, jewelry, and personal valuables at your own responsibility.",
      "Report any suspicious activity immediately to hospital security or reception.",
      "Management reserves the right to take appropriate action in case of policy violations.",
    ],
  },
];

export default function RulesPageClient() {
  const { lang, t } = useLanguage();
  const info = HOSPITAL_LOCALIZED[lang];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Header Banner */}
      <section className="bg-[#0A1D37] text-white py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-teal-400">
            {t("রোগী ও দর্শনার্থী নির্দেশিকা", "Patient & Visitor Guidelines")}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-2">
            {t("নিয়মাবলী ও বিধিমালা", "Rules & Regulations")}
          </h1>
          <p className="text-slate-300 mt-3 max-w-2xl text-sm sm:text-base">
            {t(
              `${info.name}-এ নিরাপদ, পরিচ্ছন্ন এবং সুশৃঙ্খল চিকিৎসাসেবা নিশ্চিত করতে সকল রোগী ও স্বজনদের নিচের নিয়মাবলী অনুসরণের অনুরোধ করা হচ্ছে।`,
              `To ensure safe, hygienic, and well-organized care at ${info.name}, all patients and visitors are requested to follow these rules.`
            )}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 w-full space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {RULES.map((rule) => (
            <section
              key={rule.titleEn}
              className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-sm space-y-4"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl ${rule.color} flex items-center justify-center shrink-0`}
                >
                  <rule.icon className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-bold text-[#0A1D37]">
                  {t(rule.titleBn, rule.titleEn)}
                </h2>
              </div>

              <ul className="space-y-2.5">
                {(lang === "bn" ? rule.pointsBn : rule.pointsEn).map(
                  (point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  )
                )}
              </ul>
            </section>
          ))}
        </div>

        {/* Bottom Notice */}
        <div className="rounded-3xl bg-amber-50 border border-amber-200 p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-[#0A1D37] text-base">
                {t(
                  "যেকোনো সহায়তা বা অভিযোগের জন্য",
                  "For Assistance or Feedback"
                )}
              </h3>
              <p className="text-sm text-slate-700 mt-0.5">
                {t(
                  `যেকোনো তথ্য বা অভিযোগ সরাসরি রিসেপশনে অথবা ${info.hotline} নম্বরে জানান।`,
                  `Please report any concern or inquiry directly to reception or call ${info.hotline}.`
                )}
              </p>
            </div>
          </div>

          <Link
            href="/terms"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1D37] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold shrink-0 transition-colors"
          >
            <span>{t("শর্তাবলী দেখুন", "View Terms & Conditions")}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
