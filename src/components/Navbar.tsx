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

const NAV_LINKS = [
  { href: "/", label: "হোম" },
  { href: "/#about", label: "আমাদের সম্পর্কে" },
  { href: "/services", label: "সেবাসমূহ" },
  { href: "/doctors", label: "ডাক্তারবৃন্দ" },
  { href: "/blog", label: "স্বাস্থ্য ব্লগ" },
  { href: "/contact", label: "যোগাযোগ" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Top Royal Blue Info Bar (scrolls away naturally, not fixed) */}
      <div className="w-full bg-[#1D6CF6] text-white text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <a
              href="mailto:trustonehospitalpvt@gmail.com"
              className="inline-flex items-center gap-1.5 hover:text-blue-100 transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-blue-100" />
              <span>ইমেইল: trustonehospitalpvt@gmail.com</span>
            </a>
            <a
              href="tel:01895613801"
              className="inline-flex items-center gap-1.5 hover:text-blue-100 transition-colors font-medium"
            >
              <PhoneCall className="w-3.5 h-3.5 text-blue-100" />
              <span>কল করুন: +880 1895 613 801</span>
            </a>
          </div>

          <div className="flex items-center gap-4 sm:gap-5">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-blue-50">
              <MapPin className="w-3.5 h-3.5" />
              <span>মাইজদী, নোয়াখালী</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 text-blue-50">
              <Globe className="w-3.5 h-3.5" />
              <span>ভাষা: বাংলা</span>
            </span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-white/95 hover:text-white font-semibold transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>অ্যাডমিন</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main White Navigation Bar (sticky on scroll) */}
      <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Official Trust One Hospital Logo */}
        <Link href="/" className="flex items-center group shrink-0">
          <Image
            src="/logo.png"
            alt="ট্রাস্ট ওয়ান হসপিটাল (প্রাঃ) — Trust One Hospital Pvt."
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
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions: Search + Emergency + Appointment */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <Link
            href="/doctors"
            aria-label="ডাক্তার খুঁজুন"
            title="ডাক্তার খুঁজুন"
            className="w-10 h-10 rounded-lg text-slate-700 hover:text-[#1D6CF6] hover:bg-blue-50 flex items-center justify-center transition-colors"
          >
            <Search className="w-4 h-4" />
          </Link>

          <a
            href="tel:01895613801"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-rose-400/80 bg-rose-50/40 hover:bg-rose-50 text-[#1E293B] text-sm font-semibold transition-all"
          >
            <PhoneCall className="w-4 h-4 text-rose-500" />
            <span>জরুরি সেবা</span>
          </a>

          <Link
            href="/appointment"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1D6CF6] hover:bg-[#1557D6] text-white text-sm font-semibold shadow-sm shadow-blue-600/25 transition-all"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>অ্যাপয়েন্টমেন্ট</span>
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          aria-label="মেনু খুলুন"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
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
                {item.label}
              </Link>
            );
          })}
          <div className="pt-3 flex flex-col gap-2">
            <a
              href="tel:01895613801"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-rose-400 bg-rose-50/50 text-[#1E293B] text-sm font-semibold"
            >
              <PhoneCall className="w-4 h-4 text-rose-500" />
              <span>জরুরি সেবা (+880 1895 613 801)</span>
            </a>
            <Link
              href="/appointment"
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1D6CF6] text-white text-sm font-semibold"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>অ্যাপয়েন্টমেন্ট বুক করুন</span>
            </Link>
          </div>
        </div>
      )}
      </header>
    </>
  );
}
