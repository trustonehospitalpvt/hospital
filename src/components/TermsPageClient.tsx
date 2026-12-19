"use client";

import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CalendarCheck,
  Clock,
  CreditCard,
  FileText,
  Mail,
  MapPin,
  PhoneCall,
  Scale,
  ShieldCheck,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/components/LanguageProvider";
import { HOSPITAL_LOCALIZED } from "@/lib/i18n";

const SECTIONS = [
  {
    icon: FileText,
    titleBn: "১. শর্তাবলীর গ্রহণযোগ্যতা",
    titleEn: "1. Acceptance of Terms",
    bodyBn:
      "ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)-এর ওয়েবসাইট, অনলাইন অ্যাপয়েন্টমেন্ট সিস্টেম, AI চ্যাটবট, Facebook Messenger ও WhatsApp সেবা ব্যবহারের মাধ্যমে আপনি এই শর্তাবলী মেনে চলতে সম্মত হচ্ছেন। কর্তৃপক্ষ প্রয়োজন অনুযায়ী যেকোনো সময় এই শর্তাবলী হালনাগাদ করার অধিকার সংরক্ষণ করে।",
    bodyEn:
      "By accessing or using the Trust One Hospital (Pvt.) website, online appointment system, AI chatbot, Facebook Messenger, or WhatsApp support, you agree to comply with these Terms & Conditions. The hospital reserves the right to update these terms as needed.",
  },
  {
    icon: CalendarCheck,
    titleBn: "২. অনলাইন অ্যাপয়েন্টমেন্ট ও সিরিয়াল নীতি",
    titleEn: "2. Online Appointment & Serial Policy",
    bodyBn:
      "অনলাইনে সিরিয়াল দেওয়ার সময় রোগীর সঠিক নাম, বয়স ও সচল মোবাইল নম্বর প্রদান করা বাধ্যতামূলক। বুকিং সম্পন্ন হলে আপনার প্রদত্ত নম্বরে SMS কনফার্মেশন পাঠানো হবে। ভুল তথ্য বা অকার্যকর মোবাইল নম্বরের কারণে সিরিয়াল বাতিল হতে পারে।",
    bodyEn:
      "Patients must provide an accurate full name, age, and active mobile number when booking online. A confirmation SMS is sent upon successful booking. Incomplete or inaccurate information may result in cancellation of the serial.",
  },
  {
    icon: Clock,
    titleBn: "৩. চেম্বারের সময়সূচী ও পরিবর্তন",
    titleEn: "3. Chamber Schedule & Changes",
    bodyBn:
      "বিশেষজ্ঞ চিকিৎসকদের চেম্বারের দিন ও সময় জরুরি অপারেশন, রাউন্ড বা ব্যক্তিগত কারণে যেকোনো সময় পরিবর্তিত বা স্থগিত হতে পারে। চেম্বারে আসার পূর্বে দৈনিক তালিকা দেখে অথবা 01895-613801 নম্বরে কল করে উপস্থিতি নিশ্চিত করার অনুরোধ করা হচ্ছে।",
    bodyEn:
      "Specialist doctors’ chamber timings may occasionally change due to emergency surgeries, hospital rounds, or unforeseen circumstances. Patients are advised to check the daily schedule or call 01895-613801 before arriving.",
  },
  {
    icon: CreditCard,
    titleBn: "৪. পরামর্শ ফি, বিল ও রিফান্ড নীতি",
    titleEn: "4. Consultation Fees, Billing & Refunds",
    bodyBn:
      "ডাক্তারের পরামর্শ ফি ও ডায়াগনস্টিক পরীক্ষার চার্জ হাসপাতালের নির্ধারিত তালিকা অনুযায়ী প্রযোজ্য। কোনো অনিবার্য কারণে চিকিৎসক উপস্থিত না থাকলে রোগী চাইলে পরবর্তী তারিখে সিরিয়াল স্থানান্তর করতে পারবেন অথবা হাসপাতাল রিসেপশন থেকে প্রযোজ্য নীতি অনুযায়ী সমন্বয় করা হবে।",
    bodyEn:
      "Consultation fees and diagnostic charges follow the hospital’s official rate schedule. If a doctor is unavailable due to an emergency, patients may reschedule their visit to another available date or request coordination at the reception desk.",
  },
  {
    icon: Bot,
    titleBn: "৫. AI সহায়তা ও চিকিৎসা সংক্রান্ত সতর্কতা",
    titleEn: "5. AI Assistant & Medical Disclaimer",
    bodyBn:
      "আমাদের ওয়েবসাইট, Messenger ও WhatsApp-এ ব্যবহৃত AI সহায়তাকারী শুধুমাত্র তথ্য প্রদান ও সিরিয়াল বুকিংয়ে সাহায্য করার জন্য। এটি কোনো নিবন্ধিত চিকিৎসকের বিকল্প নয় এবং কোনো রোগ নির্ণয় বা ওষুধের ডোজ নির্ধারণ করে না। জরুরি অবস্থায় (যেমন তীব্র বুকে ব্যথা, শ্বাসকষ্ট, অচেতন হওয়া বা অতিরিক্ত রক্তপাত) অবিলম্বে হাসপাতালের জরুরি বিভাগে যোগাযোগ করুন।",
    bodyEn:
      "The AI assistant available on our website, Messenger, and WhatsApp is strictly for general information and appointment assistance. It does not replace a licensed physician and cannot diagnose conditions or prescribe medications. In any emergency (severe chest pain, breathing difficulty, unconsciousness, or heavy bleeding), seek immediate emergency care.",
  },
  {
    icon: ShieldCheck,
    titleBn: "৬. গোপনীয়তা ও ব্যক্তিগত তথ্যের সুরক্ষা",
    titleEn: "6. Privacy & Personal Data Protection",
    bodyBn:
      "অ্যাপয়েন্টমেন্ট ও চ্যাট সেবার জন্য সংগৃহীত আপনার নাম, বয়স, মোবাইল নম্বর, ইমেইল ও মেসেজ শুধুমাত্র রোগী সেবা সমন্বয়, SMS কনফার্মেশন এবং আপনার প্রশ্নের উত্তর দেওয়ার কাজে ব্যবহৃত হয়। আমরা কোনো তৃতীয় পক্ষের কাছে আপনার ব্যক্তিগত তথ্য বিক্রি বা অবৈধভাবে শেয়ার করি না। আপনি যেকোনো সময় আপনার তথ্য মুছে ফেলার অনুরোধ করতে পারবেন আমাদের ইমেইলে যোগাযোগ করে।",
    bodyEn:
      "Your name, age, mobile number, email, and chat messages collected during booking or support are used strictly for patient coordination, SMS confirmations, and responding to your inquiries. We never sell or unlawfully share your personal data with third parties. You may request deletion of your personal data anytime by emailing us.",
  },
  {
    icon: Scale,
    titleBn: "৭. মেধাস্বত্ব ও ওয়েবসাইট ব্যবহারের বিধি",
    titleEn: "7. Intellectual Property & Acceptable Use",
    bodyBn:
      "এই ওয়েবসাইটের লোগো, ডিজাইন, ডাক্তারদের তালিকা, নিবন্ধ ও সব কনটেন্ট ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)-এর সম্পত্তি। অনুমতি ছাড়া বাণিজ্যিক উদ্দেশ্যে কোনো কনটেন্ট কপি বা পুনঃব্যবহার করা নিষিদ্ধ। ওয়েবসাইটে কোনো ধরনের ক্ষতিকর কার্যক্রম বা ভুয়া বুকিং করা আইনত দণ্ডনীয়।",
    bodyEn:
      "All logos, designs, doctor profiles, articles, and media on this website belong to Trust One Hospital (Pvt.). Unauthorized copying or commercial reuse is prohibited. Misuse of the booking system or submitting fake appointments is strictly forbidden.",
  },
];

export default function TermsPageClient() {
  const { lang, t } = useLanguage();
  const info = HOSPITAL_LOCALIZED[lang];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      {/* Header Banner */}
      <section className="bg-[#0A1D37] text-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-teal-400">
            {t("আইনি ও সেবা নীতিমালা", "Legal & Service Policy")}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-2">
            {t("শর্তাবলী (Terms & Conditions)", "Terms & Conditions")}
          </h1>
          <p className="text-slate-300 mt-3 max-w-2xl text-sm sm:text-base">
            {t(
              `${info.name}-এর ওয়েবসাইট, অনলাইন অ্যাপয়েন্টমেন্ট, SMS কনফার্মেশন এবং AI চ্যাট সেবা ব্যবহারের শর্তাবলী ও গোপনীয়তা নীতি।`,
              `Terms, conditions, and data privacy guidelines governing the use of ${info.name}’s website, online booking, SMS notifications, and AI chat support.`
            )}
          </p>
          <p className="text-xs text-slate-400 mt-4">
            {t("সর্বশেষ হালনাগাদ: ডিসেম্বর ২০২৬", "Last updated: December 2026")}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 w-full space-y-6">
        {SECTIONS.map((sec) => (
          <section
            key={sec.titleEn}
            className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm flex items-start gap-4"
          >
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#1D6CF6] flex items-center justify-center shrink-0 mt-0.5">
              <sec.icon className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <h2 className="text-lg sm:text-xl font-bold text-[#0A1D37]">
                {t(sec.titleBn, sec.titleEn)}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t(sec.bodyBn, sec.bodyEn)}
              </p>
            </div>
          </section>
        ))}

        {/* Contact & Cross-Link Card */}
        <div className="rounded-3xl bg-[#0A1D37] text-white p-7 sm:p-9 space-y-5">
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold">
              {t("যোগাযোগ ও তথ্য সংক্রান্ত প্রশ্ন", "Contact & Data Inquiries")}
            </h2>
            <p className="text-sm text-slate-300">
              {t(
                "এই শর্তাবলী বা আপনার ব্যক্তিগত তথ্য মুছে ফেলা/সংশোধন সংক্রান্ত যেকোনো অনুরোধের জন্য আমাদের সাথে যোগাযোগ করুন:",
                "For questions regarding these terms or requests to update/delete your personal data, please contact us:"
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span>{info.address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <PhoneCall className="w-4 h-4 text-teal-400 shrink-0" />
              <a href="tel:01895613801" className="hover:underline font-semibold">
                {info.hotline}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-teal-400 shrink-0" />
              <a
                href={`mailto:${info.email}`}
                className="hover:underline truncate"
              >
                {info.email}
              </a>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/rules"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D6CF6] hover:bg-[#1557D6] text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>
                {t(
                  "হাসপাতালের নিয়মাবলী পড়ুন",
                  "Read Rules & Regulations"
                )}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>{t("যোগাযোগ পেজ", "Contact Page")}</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
