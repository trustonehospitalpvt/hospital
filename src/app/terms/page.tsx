import type { Metadata } from "next";
import TermsPageClient from "@/components/TermsPageClient";

export const metadata: Metadata = {
  title: "Terms & Conditions — Trust One Hospital (Pvt.)",
  description:
    "ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)-এর শর্তাবলী, অনলাইন অ্যাপয়েন্টমেন্ট নীতি ও গোপনীয়তা নীতিমালা।",
};

export default function TermsPage() {
  return <TermsPageClient />;
}
