"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  CalendarCheck,
  Globe,
  Mail,
  MapPin,
  Menu,
  PhoneCall,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import NoticeTicker from "@/components/NoticeTicker";

const NAV_LINKS = [
  { href: "/", bn: "হোম", en: "Home" },
  { href: "/#about", bn: "আমাদের সম্পর্কে", en: "About Us" },
  { href: "/services", bn: "সেবাসমূহ", en: "Services" },
  { href: "/doctors", bn: "ডাক্তারবৃন্দ", en: "Doctors" },
  { href: "/blog", bn: "স্বাস্থ্য ব্লগ", en: "Health Blog" },
  { href: "/contact", bn: "যোগাযোগ", en: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();

  return (
    <>
      {/* Sliding Notice Bar (Above Navbar — managed from Admin Dashboard) */}
      <NoticeTicker />

      {/* Top Royal Blue Info Bar (scrolls away naturally, not fixed) */}
      <div className="w-full bg-[#1D6CF6] text-white text-xs no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <a
              href="mailto:trustonehospitalpvt@gmail.com"
              className="inline-flex items-center gap-1.5 hover:text-blue-100 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-blue-100" />
              <span>
                {t(
                  "ইমেইল: trustonehospitalpvt@gmail.com",
                  "Email: trustonehospitalpvt@gmail.com"
                )}
              </span>
            </a>
            <a
              href="tel:01895613801"
              className="inline-flex items-center gap-1.5 hover:text-blue-100 transition-colors font-medium"
            >
              <PhoneCall className="w-3.5 h-3.5 text-blue-100" />
              <span>
                {t(
                  "কল করুন: +880 1895 613 801",
                  "Call: +880 1895 613 801"
                )}
              </span>
            </a>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-blue-50">
              <MapPin className="w-3.5 h-3.5" />
              <span>{t("মাইজদী, নোয়াখালী", "Maizdee, Noakhali")}</span>
            </span>

            {/* Bangla / English Switcher */}
            <div
              className="inline-flex items-center gap-1.5"
              role="group"
              aria-label={t("ভাষা নির্বাচন করুন", "Select language")}
            >
              <Globe className="w-3.5 h-3.5 text-blue-100 shrink-0" />
              <div className="inline-flex items-center rounded-full bg-white/15 border border-white/25 p-0.5">
                <button
                  type="button"
                  onClick={() => setLang("bn")}
                  aria-pressed={lang === "bn"}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${lang === "bn"
                    ? "bg-white text-[#1D6CF6] shadow-xs"
                    : "text-white/90 hover:text-white"
                    }`}
                >
                  বাংলা
                </button>
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  aria-pressed={lang === "en"}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${lang === "en"
                    ? "bg-white text-[#1D6CF6] shadow-xs"
                    : "text-white/90 hover:text-white"
                    }`}
                >
                  EN
                </button>
              </div>
            </div>


          </div>
        </div>
      </div>

      {/* Main White Navigation Bar (sticky on scroll) */}
      <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-xs no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Official Trust One Hospital Logo */}
          <Link href="/" className="flex items-center group shrink-0">
            <Image
              src="/logo.png"
              alt={t(
                "ট্রাস্ট ওয়ান হসপিটাল (প্রাঃ) — Trust One Hospital Pvt.",
                "Trust One Hospital (Pvt.)"
              )}
              width={936}
              height={156}
              priority
              className="h-9 sm:h-11 w-auto object-contain transition-transform group-hover:scale-[1.02]"
            />
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : !item.href.includes("#") && pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${active
                    ? "text-[#1D6CF6]"
                    : "text-slate-700 hover:text-[#1D6CF6]"
                    }`}
                >
                  {t(item.bn, item.en)}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions: Search + Emergency + Appointment */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <Link
              href="/doctors"
              aria-label={t("ডাক্তার খুঁজুন", "Find a Doctor")}
              title={t("ডাক্তার খুঁজুন", "Find a Doctor")}
              className="w-10 h-10 rounded-lg text-slate-700 hover:text-[#1D6CF6] hover:bg-blue-50 flex items-center justify-center transition-colors"
            >
              <Search className="w-4 h-4" />
            </Link>

            <a
              href="tel:01895613801"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-rose-400/80 bg-rose-50/40 hover:bg-rose-50 text-[#1E293B] text-sm font-semibold transition-all"
            >
              <PhoneCall className="w-4 h-4 text-rose-500" />
              <span>{t("জরুরি সেবা", "Emergency")}</span>
            </a>

            <Link
              href="/appointment"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D6CF6] hover:bg-[#1557D6] text-white text-sm font-semibold shadow-sm shadow-blue-600/25 transition-all"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{t("অ্যাপয়েন্টমেন্ট", "Appointment")}</span>
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            aria-label={t("মেনু খুলুন", "Toggle menu")}
          >
            {mobileOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 pt-3 pb-5 space-y-1 shadow-lg">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : !item.href.includes("#") && pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block px-3.5 py-2.5 rounded-lg text-sm font-semibold ${active
                    ? "bg-blue-50 text-[#1D6CF6]"
                    : "text-slate-700 hover:bg-slate-50"
                    }`}
                >
                  {t(item.bn, item.en)}
                </Link>
              );
            })}

            {/* Mobile Language Switcher */}
            <div className="pt-2 px-3.5 pb-1 flex items-center justify-between border-t border-slate-100 mt-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                <Globe className="w-4 h-4 text-[#1D6CF6]" />
                <span>{t("ভাষা", "Language")}</span>
              </span>
              <div className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 p-0.5">
                <button
                  type="button"
                  onClick={() => setLang("bn")}
                  aria-pressed={lang === "bn"}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${lang === "bn"
                    ? "bg-[#1D6CF6] text-white shadow-xs"
                    : "text-slate-600"
                    }`}
                >
                  বাংলা
                </button>
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  aria-pressed={lang === "en"}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${lang === "en"
                    ? "bg-[#1D6CF6] text-white shadow-xs"
                    : "text-slate-600"
                    }`}
                >
                  English
                </button>
              </div>
            </div>

            <div className="pt-3 flex flex-col gap-2">
              <a
                href="tel:01895613801"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-rose-400 bg-rose-50/50 text-[#1E293B] text-sm font-semibold"
              >
                <PhoneCall className="w-4 h-4 text-rose-500" />
                <span>
                  {t(
                    "জরুরি সেবা (+880 1895 613 801)",
                    "Emergency (+880 1895 613 801)"
                  )}
                </span>
              </a>
              <Link
                href="/appointment"
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1D6CF6] text-white text-sm font-semibold"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>{t("অ্যাপয়েন্টমেন্ট বুক করুন", "Book Appointment")}</span>
              </Link>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
