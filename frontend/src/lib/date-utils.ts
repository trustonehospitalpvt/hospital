import { toBanglaNumber } from "@/lib/bangla";
import type { DailyDoctorEntryDTO } from "@/types/hospil";

export const WEEKDAYS_BN = [
  "রবিবার",
  "সোমবার",
  "মঙ্গলবার",
  "বুধবার",
  "বৃহস্পতিবার",
  "শুক্রবার",
  "শনিবার",
];

export const WEEKDAYS_EN = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function getDhakaTodayIso(): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const yyyy = parts.find((p) => p.type === "year")?.value ?? "";
  const mm = parts.find((p) => p.type === "month")?.value ?? "";
  const dd = parts.find((p) => p.type === "day")?.value ?? "";
  return `${yyyy}-${mm}-${dd}`;
}

export function normalizeDisplayDateToIso(input: string): string | null {
  if (!input) return null;
  const ascii = input
    .trim()
    .replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
  const isoMatch = ascii.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, "0")}-${isoMatch[3].padStart(2, "0")}`;
  }
  const dmyMatch = ascii.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2].padStart(2, "0")}-${dmyMatch[1].padStart(2, "0")}`;
  }
  return null;
}

export function addDaysIso(isoDate: string, days: number): string {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  const d = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  d.setUTCDate(d.getUTCDate() + days);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function getWeekdayForIso(isoDate: string): {
  index: number;
  bn: string;
  en: string;
} {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return { index: 0, bn: WEEKDAYS_BN[0], en: WEEKDAYS_EN[0] };
  }
  const d = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  const idx = d.getUTCDay();
  return { index: idx, bn: WEEKDAYS_BN[idx], en: WEEKDAYS_EN[idx] };
}

export function formatIsoToDisplayBn(isoDate: string): string {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  return toBanglaNumber(`${match[3]}/${match[2]}/${match[1]}`);
}

export function formatIsoToDisplayEn(isoDate: string): string {
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function formatTimeBn(value: string): string {
  const match = value?.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return value || "";
  const hour24 = Number(match[1]);
  const minute = match[2];
  let period = "সকাল";
  if (hour24 >= 12 && hour24 < 16) period = "দুপুর";
  else if (hour24 >= 16 && hour24 < 18) period = "বিকাল";
  else if (hour24 >= 18 && hour24 < 20) period = "সন্ধ্যা";
  else if (hour24 >= 20 || hour24 < 4) period = "রাত";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const hh = String(hour12).padStart(2, "0");
  return `${period} ${toBanglaNumber(`${hh}:${minute}`)} টা`;
}

export function formatTimeEn(value: string): string {
  const match = value?.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return value || "";
  const hour24 = Number(match[1]);
  const minute = match[2];
  const suffix = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const hh = String(hour12).padStart(2, "0");
  return `${hh}:${minute} ${suffix}`;
}

export function formatChamberRangeBn(start: string, end: string): string {
  const s = formatTimeBn(start);
  const e = formatTimeBn(end);
  if (s && e) return `${s} থেকে ${e} পর্যন্ত।`;
  return s || e || "চেম্বারের নির্ধারিত সময়";
}

export function formatChamberRangeEn(start: string, end: string): string {
  const s = formatTimeEn(start);
  const e = formatTimeEn(end);
  if (s && e) return `${s} – ${e}`;
  return s || e || "Scheduled chamber hours";
}

export function formatDailyListEntriesForAi(
  entries: DailyDoctorEntryDTO[],
  lang: "bn" | "en" = "bn"
): string {
  return [...entries]
    .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
    .map((entry, idx) => {
      const prefix = entry.designation ? `${entry.designation} ` : "";
      const time =
        lang === "en"
          ? formatChamberRangeEn(entry.chamberStart, entry.chamberEnd)
          : formatChamberRangeBn(entry.chamberStart, entry.chamberEnd);
      const num = lang === "en" ? String(idx + 1) : toBanglaNumber(idx + 1);
      return `${num}. ${prefix}${entry.name}\n   ${entry.specialty}\n   🕒 ${time}`;
    })
    .join("\n\n");
}
