import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, Hind_Siliguri } from "next/font/google";
import HospitalChatWidget from "@/components/HospitalChatWidget";
import { LanguageProvider } from "@/components/LanguageProvider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-bengali",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Trust One Hospital (Pvt.) — Specialist Doctors & Online Appointment",
  description:
    "ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ), মাইজদী, নোয়াখালী — বিশেষজ্ঞ চিকিৎসকদের পূর্ণাঙ্গ তালিকা ও অনলাইন অ্যাপয়েন্টমেন্ট বুকিং।",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${plusJakarta.variable} ${inter.variable} ${hindSiliguri.variable} scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-white text-slate-900 font-sans selection:bg-teal-100 selection:text-teal-900">
        <LanguageProvider>
          {children}
          <HospitalChatWidget />
        </LanguageProvider>
      </body>
    </html>
  );
}
