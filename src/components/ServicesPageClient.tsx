"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/components/LanguageProvider";
import type { ServiceDTO } from "@/types/hospil";

export default function ServicesPageClient({
  services,
}: {
  services: ServiceDTO[];
}) {
  const { t, deptLabel } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <section className="bg-[#0A1D37] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-teal-400">
            {t("আধুনিক চিকিৎসা সেবা", "Clinical Excellence")}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-2">
            {t(
              "চিকিৎসা বিভাগ ও সেবাসমূহ",
              "Medical Departments & Services"
            )}
          </h1>
          <p className="text-slate-300 mt-3 max-w-2xl text-sm sm:text-base">
            {t(
              "ট্রাস্ট ওয়ান হাসপাতালের বিশেষায়িত চিকিৎসা বিভাগ, আধুনিক ডায়াগনস্টিক প্রযুক্তি ও মানসম্মত সেবাসমূহ সম্পর্কে বিস্তারিত জানুন।",
              "Explore our specialized departments powered by advanced clinical technology and compassionate care at Trust One Hospital."
            )}
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((svc) => (
            <article
              key={svc._id}
              className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all flex flex-col"
            >
              <div className="relative h-56 w-full bg-slate-100">
                <Image
                  src={svc.imageUrl}
                  alt={svc.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 text-xs font-bold text-[#0A1D37]">
                  {deptLabel(svc.department)}
                </div>
                <div className="absolute bottom-4 right-4 px-3 py-1 rounded-full bg-teal-600 text-white text-xs font-semibold">
                  {svc.priceRange}
                </div>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <h2 className="text-xl font-bold text-[#0A1D37]">{svc.title}</h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {svc.description}
                </p>

                <ul className="mt-5 space-y-2 flex-1">
                  {svc.features.map((f) => (
                    <li
                      key={f}
                      className="text-xs font-medium text-slate-700 flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/appointment?department=${encodeURIComponent(
                    svc.department
                  )}`}
                  className="mt-6 w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>
                    {t("এই বিভাগে বুক করুন", "Book Department Visit")}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
