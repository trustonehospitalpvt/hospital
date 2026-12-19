"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

const FAQS = [
  {
    qBn: "অনলাইনে অ্যাপয়েন্টমেন্ট বুক করলে কি সাথে সাথে SMS পাবো?",
    qEn: "Will I receive an instant SMS after booking an online appointment?",
    aBn: "হ্যাঁ! অ্যাপয়েন্টমেন্ট কনফার্ম করার সাথে সাথে আপনার দেওয়া মোবাইল নম্বরে BulkSMSBD-এর মাধ্যমে অটোমেটিক কনফার্মেশন SMS চলে যাবে—যেখানে ডাক্তারের নাম, তারিখ, সময়, বুকিং কোড এবং হটলাইন নম্বর উল্লেখ থাকবে।",
    aEn: "Yes! As soon as you confirm your booking, an automatic confirmation SMS is sent to your mobile number via BulkSMSBD with the doctor’s name, date, time, booking code, and hotline number.",
  },
  {
    qBn: "ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ) কোথায় অবস্থিত?",
    qEn: "Where is Trust One Hospital (Pvt.) located?",
    aBn: "আমাদের ঠিকানা: হাসপাতাল রোড, (পুরাতন পাসপোর্ট অফিসের বিপরীত পাশে), মাইজদী, নোয়াখালী।",
    aEn: "Our address is Hospital Road (Opposite the Old Passport Office), Maizdee, Noakhali.",
  },
  {
    qBn: "ফোনে সিরিয়াল বা অ্যাপয়েন্টমেন্ট নেওয়ার নম্বর কোনটি?",
    qEn: "What is the phone number for appointments and serials?",
    aBn: "সকল বিশেষজ্ঞ চিকিৎসকের অ্যাপয়েন্টমেন্ট ও তথ্যের জন্য কল করুন 01895-613801। এছাড়া চর্ম ও যৌনরোগ বিশেষজ্ঞ ডাঃ মোঃ ওয়ালী উদ্দিন মাসুদের জন্য আলাদা সিরিয়াল নম্বর 01770-033500।",
    aEn: "Call 01895-613801 for appointments and information for all specialist doctors. For Dermatology specialist Dr. Md. Wali Uddin Masud, the dedicated serial number is 01770-033500.",
  },
  {
    qBn: "ডাক্তারদের চেম্বারের সময়সূচী কীভাবে দেখবো?",
    qEn: "How can I check doctors’ chamber schedules?",
    aBn: "যেকোনো চিকিৎসকের কার্ডের 'বিস্তারিত' বাটনে ক্লিক করলে তাঁর পূর্ণাঙ্গ শিক্ষাগত যোগ্যতা, অভিজ্ঞতা, চেম্বারের দিন-সময় এবং সরাসরি বুকিং ফর্ম দেখতে পারবেন।",
    aEn: "Click the 'Details' button on any doctor’s card to view their full qualifications, experience, chamber days and hours, and direct booking form.",
  },
  {
    qBn: "শুক্রবার কি চেম্বার ও জরুরি বিভাগ খোলা থাকে?",
    qEn: "Are chambers and the emergency department open on Fridays?",
    aBn: "আমাদের ইমার্জেন্সি ও জরুরি সেবা ২৪ ঘণ্টা খোলা থাকে। কিছু বিশেষজ্ঞ চিকিৎসক শুক্রবার ব্যতীত প্রতিদিন বসেন; নির্দিষ্ট চিকিৎসকের শুক্রবারের সময়সূচী নিশ্চিত হতে 01895-613801 নম্বরে যোগাযোগ করুন।",
    aEn: "Our Emergency department is open 24/7. Some specialists see patients daily except Friday; please call 01895-613801 to confirm a specific doctor’s Friday schedule.",
  },
];

export default function LandingFaq() {
  const { t } = useLanguage();
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div className="space-y-3">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.qEn}
            className={`rounded-2xl border transition-all ${
              isOpen
                ? "bg-white border-blue-200 shadow-md shadow-blue-900/5"
                : "bg-white/80 border-slate-200/80 hover:border-blue-200"
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
            >
              <span className="font-bold text-sm sm:text-base text-[#0A1D37]">
                {t(item.qBn, item.qEn)}
              </span>
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${
                  isOpen
                    ? "bg-[#1D6CF6] text-white rotate-180"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                <ChevronDown className="w-4 h-4" />
              </span>
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                {t(item.aBn, item.aEn)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
