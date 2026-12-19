import type { Metadata } from "next";
import RulesPageClient from "@/components/RulesPageClient";

export const metadata: Metadata = {
  title: "Rules & Regulations — Trust One Hospital (Pvt.)",
  description:
    "ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)-এর রোগী, স্বজন ও দর্শনার্থীদের জন্য নিয়মাবলী ও বিধিমালা।",
};

export default function RulesPage() {
  return <RulesPageClient />;
}
