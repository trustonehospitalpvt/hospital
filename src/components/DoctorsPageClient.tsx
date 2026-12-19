"use client";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import DoctorDirectory from "@/components/DoctorDirectory";
import { useLanguage } from "@/components/LanguageProvider";
import type { DoctorDTO } from "@/types/hospil";

export default function DoctorsPageClient({
  doctors,
}: {
  doctors: DoctorDTO[];
}) {
  const { t, formatNum } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <section className="bg-[#0A1D37] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-teal-400">
            {t(
              "ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ) · মাইজদী, নোয়াখালী",
              "Trust One Hospital (Pvt.) · Maizdee, Noakhali"
            )}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-2">
            {t("বিশেষজ্ঞ চিকিৎসকদের তালিকা", "Specialist Doctors Directory")}
          </h1>
          <p className="text-slate-300 mt-3 max-w-2xl text-sm sm:text-base">
            {t(
              `আমাদের ${formatNum(doctors.length)} জন অভিজ্ঞ বিশেষজ্ঞ চিকিৎসকের বিস্তারিত তথ্য, শিক্ষাগত যোগ্যতা ও চেম্বারের সময়সূচী দেখুন এবং সরাসরি অনলাইনে অ্যাপয়েন্টমেন্ট বুক করুন।`,
              `Explore full profiles, qualifications, and chamber schedules of our ${formatNum(doctors.length)} experienced specialists and book your appointment online.`
            )}
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 w-full">
        <DoctorDirectory doctors={doctors} />
      </main>

      <Footer />
    </div>
  );
}
