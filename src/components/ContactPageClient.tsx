"use client";

import { Clock, Mail, MapPin, PhoneCall } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactForm from "@/components/ContactForm";
import { useLanguage } from "@/components/LanguageProvider";
import { HOSPITAL_LOCALIZED } from "@/lib/i18n";

export default function ContactPageClient() {
  const { lang, t } = useLanguage();
  const info = HOSPITAL_LOCALIZED[lang];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <section className="bg-[#0A1D37] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-teal-400">
            {t("যোগাযোগ করুন", "Get in Touch")}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-2">
            {t(
              "ট্রাস্ট ওয়ান হাসপাতালে যোগাযোগ",
              "Contact Trust One Hospital (Pvt.)"
            )}
          </h1>
          <p className="text-slate-300 mt-3 max-w-2xl text-sm sm:text-base">
            {t(
              "ল্যাব রিপোর্ট, অ্যাপয়েন্টমেন্ট, ভর্তি বা যেকোনো চিকিৎসা সেবা সম্পর্কে জানতে যেকোনো সময় আমাদের সাথে যোগাযোগ করুন।",
              "Questions about lab reports, appointments, admissions, or specialist chambers? Reach out anytime."
            )}
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            {[
              {
                icon: PhoneCall,
                title: t(
                  "২৪/৭ জরুরি ও হেল্পলাইন",
                  "24/7 Emergency & Helpline"
                ),
                line1: info.intlPhone,
                line2: t(
                  "অ্যাম্বুলেন্স ও জরুরি সেবা ২৪ ঘণ্টা চালু",
                  "Ambulance & Trauma Dispatch Available 24 Hours"
                ),
              },
              {
                icon: MapPin,
                title: t("হাসপাতালের ঠিকানা", "Hospital Campus"),
                line1: info.address,
                line2: info.plusCode,
                href: info.googleMapsUrl,
                cta: t("Google Maps-এ দেখুন", "Open in Google Maps"),
              },
              {
                icon: Mail,
                title: t("ইমেইল ঠিকানা", "Patient Relations Email"),
                line1: info.email,
                line2: info.footerEmail,
              },
              {
                icon: Clock,
                title: t("রোগী দেখার সময়", "Visiting Hours"),
                line1: info.hours,
                line2: t(
                  "জরুরি বিভাগ ও আইসিইউ: ২৪ ঘণ্টা খোলা",
                  "Emergency & ICU: Open 24/7"
                ),
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#0A1D37]">
                    {item.title}
                  </h3>
                  <p className="text-sm font-semibold text-slate-800 mt-0.5">
                    {item.line1}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.line2}</p>
                  {"href" in item && item.href && (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 mt-2 text-xs font-bold text-[#1D6CF6] hover:underline"
                    >
                      {item.cta} →
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
