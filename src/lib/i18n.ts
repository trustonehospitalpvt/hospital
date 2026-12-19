import { getDeptBangla, toBanglaNumber } from "@/lib/bangla";

export type Language = "bn" | "en";

export const LANGUAGE_STORAGE_KEY = "trustone_lang";
export const LANGUAGE_EVENT_NAME = "trustone-lang-change";

export const TIME_SLOT_BN: Record<string, string> = {
  "10:00 AM": "সকাল ১০:০০",
  "11:30 AM": "সকাল ১১:৩০",
  "01:00 PM": "দুপুর ০১:০০",
  "02:00 PM": "দুপুর ০২:০০",
  "03:00 PM": "দুপুর ০৩:০০",
  "04:00 PM": "বিকাল ০৪:০০",
  "05:00 PM": "বিকাল ০৫:০০",
  "06:30 PM": "সন্ধ্যা ০৬:৩০",
  "07:30 PM": "রাত ০৭:৩০",
};

export function formatNumber(input: number | string, lang: Language): string {
  return lang === "bn" ? toBanglaNumber(input) : String(input);
}

export function getDeptLabel(dept: string, lang: Language): string {
  if (lang === "bn") return getDeptBangla(dept);
  return dept === "All" ? "All Departments" : dept;
}

export function getTimeSlotLabel(slot: string, lang: Language): string {
  if (lang === "bn") return TIME_SLOT_BN[slot] || slot;
  return slot;
}

export const HOSPITAL_LOCALIZED = {
  bn: {
    name: "ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)",
    address:
      "হাসপাতাল রোড, (পুরাতন পাসপোর্ট অফিসের বিপরীত পাশে), মাইজদী, নোয়াখালী।",
    shortLocation: "মাইজদী, নোয়াখালী",
    googleMapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Trust+One+Hospital+Hospital+Road+Maijdee+Noakhali",
    plusCode: "V3CR+WGQ, Noakhali",
    hotline: "01895-613801",
    intlPhone: "+880 1895 613 801",
    email: "trustonehospitalpvt@gmail.com",
    footerEmail: "trustonehospitalpvt@gmail.com",
    website: "trustonehospitalpvt.com",
    hours: ": সকাল ৯:০০ – রাত ৯:০০",
  },
  en: {
    name: "Trust One Hospital (Pvt.)",
    address:
      "Hospital Road (Opposite Old Passport Office), Maizdee, Noakhali.",
    shortLocation: "Maizdee, Noakhali",
    googleMapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Trust+One+Hospital+Hospital+Road+Maijdee+Noakhali",
    plusCode: "V3CR+WGQ, Noakhali",
    hotline: "01895-613801",
    intlPhone: "+880 1895 613 801",
    email: "trustonehospitalpvt@gmail.com",
    footerEmail: "trustonehospitalpvt@gmail.com",
    website: "trustonehospitalpvt.com",
    hours: "9:00 AM – 9:00 PM",
  },
} as const;
