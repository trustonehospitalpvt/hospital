"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "অনলাইনে অ্যাপয়েন্টমেন্ট বুক করলে কি সাথে সাথে SMS পাবো?",
    answer:
      "হ্যাঁ! অ্যাপয়েন্টমেন্ট কনফার্ম করার সাথে সাথে আপনার দেওয়া মোবাইল নম্বরে BulkSMSBD-এর মাধ্যমে অটোমেটিক কনফার্মেশন SMS চলে যাবে—যেখানে ডাক্তারের নাম, তারিখ, সময়, বুকিং কোড এবং হটলাইন নম্বর উল্লেখ থাকবে।",
  },
  {
    question: "ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ) কোথায় অবস্থিত?",
    answer:
      "আমাদের ঠিকানা: হাসপাতাল রোড, (পুরাতন পাসপোর্ট অফিসের বিপরীত পাশে), মাইজদী, নোয়াখালী।",
  },
  {
    question: "ফোনে সিরিয়াল বা অ্যাপয়েন্টমেন্ট নেওয়ার নম্বর কোনটি?",
    answer:
      "সকল বিশেষজ্ঞ চিকিৎসকের অ্যাপয়েন্টমেন্ট ও তথ্যের জন্য কল করুন 01895-613801। এছাড়া চর্ম ও যৌনরোগ বিশেষজ্ঞ ডাঃ মোঃ ওয়ালী উদ্দিন মাসুদের জন্য আলাদা সিরিয়াল নম্বর 01770-033500।",
  },
  {
    question: "ডাক্তারদের চেম্বারের সময়সূচী কীভাবে দেখবো?",
    answer:
      "যেকোনো চিকিৎসকের কার্ডের 'See More' বাটনে ক্লিক করলে তাঁর পূর্ণাঙ্গ শিক্ষাগত যোগ্যতা, অভিজ্ঞতা, চেম্বারের দিন-সময় এবং সরাসরি বুকিং ফর্ম দেখতে পারবেন।",
  },
  {
    question: "শুক্রবার কি চেম্বার ও জরুরি বিভাগ খোলা থাকে?",
    answer:
      "আমাদের ইমার্জেন্সি ও জরুরি সেবা ২৪ ঘণ্টা খোলা থাকে। কিছু বিশেষজ্ঞ চিকিৎসক শুক্রবার ব্যতীত প্রতিদিন বসেন; নির্দিষ্ট চিকিৎসকের শুক্রবারের সময়সূচী নিশ্চিত হতে 01895-613801 নম্বরে যোগাযোগ করুন।",
  },
];

export default function LandingFaq() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div className="space-y-3">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.question}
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
                {item.question}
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
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
