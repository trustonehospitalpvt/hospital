export const DEPARTMENT_BN: Record<string, string> = {
  All: "সকল বিভাগ",
  "Neuro-Medicine & Surgery": "নিউরো-মেডিসিন ও সার্জারি",
  "Pediatrics & Neonatology": "নবজাতক ও শিশুরোগ",
  "Pediatric Surgery": "শিশু সার্জারি",
  ENT: "নাক, কান ও গলা (ইএনটি)",
  Urology: "ইউরোলজি",
  "Medicine & Chest": "মেডিসিন ও বক্ষব্যাধি",
  "Gynecology & Obstetrics": "গাইনী ও প্রসূতি",
  Cardiology: "হৃদরোগ ও মেডিসিন",
  "Burn & Plastic Surgery": "বার্ন ও প্লাস্টিক সার্জারি",
  Orthopedics: "অর্থোপেডিক্স",
  "Dermatology & Venereology": "চর্ম ও যৌনরোগ",
  "General Surgery": "জেনারেল সার্জারি",
  Neurology: "নিউরোলজি",
  Pediatrics: "শিশুরোগ",
  "Dental Care": "ডেন্টাল কেয়ার",
  Diagnostics: "ডায়াগনস্টিক",
};

export function getDeptBangla(dept: string): string {
  return DEPARTMENT_BN[dept] || dept;
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBanglaNumber(input: number | string): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}
