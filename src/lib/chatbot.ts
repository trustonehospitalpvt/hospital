import {
  DEVELOPER_INFO,
  HOSPITAL_KNOWLEDGE,
  PERMANENT_KNOWLEDGE_DOCTORS,
  type KnowledgeDoctor,
} from "@/lib/ai-knowledge";
import { getDoctors } from "@/lib/data";
import { connectDB } from "@/lib/mongodb";
import AiConfig from "@/models/AiConfig";
import Appointment from "@/models/Appointment";
import DailyDoctorList from "@/models/DailyDoctorList";
import Notice from "@/models/Notice";
import Service from "@/models/Service";
import {
  generateGeminiSmartReply,
  isGeminiConfigured,
  type ChatHistoryTurn,
} from "@/lib/gemini";
import {
  chargeAiReply,
  checkAiAccess,
  type AiBlockReason,
} from "@/lib/ai-billing";
import {
  addDaysIso,
  formatDailyListEntriesForAi,
  formatIsoToDisplayBn,
  formatIsoToDisplayEn,
  getDhakaTodayIso,
  getWeekdayForIso,
  normalizeDisplayDateToIso,
} from "@/lib/date-utils";

export interface ChatContext {
  active_doctor_name?: string;
  active_doctor_department?: string;
  last_discussed_doctor?: string;
  current_booking_intent?: boolean;
  booking_step?:
  | "idle"
  | "confirm_doctor"
  | "collect_details"
  | "confirm_summary"
  | "confirmed";
  selected_chamber_date?: string;
  selected_chamber_time?: string;
  patient_name?: string;
  patient_age?: string;
  patient_phone?: string;
  booking_status?: string;
  human_handover?: boolean;
  last_booking_fingerprint?: string;
}

export interface ChatResponse {
  reply: string;
  quickReplies: string[];
  context: ChatContext;
  aiProvider?: "gemini" | "fallback" | "blocked";
  billingBlocked?: boolean;
  billingReason?: AiBlockReason;
  booking?: {
    bookingCode: string;
    doctorName: string;
    date: string;
    time: string;
    smsStatus?: string;
  };
}

const GREETING_QUICK_REPLIES = [
  "আজকের ডাক্তার তালিকা",
  "ডাক্তারের সিরিয়াল নিতে চাই",
  "চেম্বারের সময় জানতে চাই",
  "হাসপাতালের ঠিকানা",
];

const DOCTOR_QUICK_REPLIES = [
  "এই ডাক্তারের সিরিয়াল নিন",
  "চেম্বারের সময় দেখুন",
  "অন্য ডাক্তার নির্বাচন করুন",
];

const DEPT_QUICK_REPLIES = [
  "শিশু ডাক্তার",
  "গাইনি ডাক্তার",
  "মেডিসিন ও হৃদরোগ",
  "নিউরো ডাক্তার",
  "চর্ম ও যৌনরোগ",
  "অর্থোপেডিক্স",
];

function getDhakaNow(): { dateStr: string; isoDate: string; weekdayIndex: number; weekdayBn: string } {
  const isoDate = getDhakaTodayIso();
  const wd = getWeekdayForIso(isoDate);
  const [yyyy, mm, dd] = isoDate.split("-");
  return {
    dateStr: `${dd}/${mm}/${yyyy}`,
    isoDate,
    weekdayIndex: wd.index,
    weekdayBn: wd.bn,
  };
}

function normalizeDigitsToAscii(text: string): string {
  return text.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
}

function extractRequestedDate(
  message: string,
  todayIso: string
): { isoDate: string; explicit: boolean } {
  const ascii = normalizeDigitsToAscii(message);

  // Explicit YYYY-MM-DD
  const isoMatch = ascii.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (isoMatch) {
    return {
      isoDate: `${isoMatch[1]}-${isoMatch[2].padStart(2, "0")}-${isoMatch[3].padStart(2, "0")}`,
      explicit: true,
    };
  }

  // Explicit DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = ascii.match(/\b(\d{1,2})[/-](\d{1,2})[/-](\d{4})\b/);
  if (dmyMatch) {
    return {
      isoDate: `${dmyMatch[3]}-${dmyMatch[2].padStart(2, "0")}-${dmyMatch[1].padStart(2, "0")}`,
      explicit: true,
    };
  }

  // Day after tomorrow / পরশু / porshu
  if (/(পরশুদিন|পরশু|দিন পর|day after tomorrow|\bporshu(?:din)?\b)/i.test(message)) {
    return { isoDate: addDaysIso(todayIso, 2), explicit: true };
  }

  // Yesterday / গতকাল / gotokal
  if (/(গত\s*কাল|yesterday|\bgoto\s*kal\b)/i.test(message)) {
    return { isoDate: addDaysIso(todayIso, -1), explicit: true };
  }

  // Tomorrow / আগামীকাল / আগামী কাল / কালকে / agami kal / kal / tmrw
  if (
    /(আগাম[ীি]\s*কাল(?:ের)?|কালকের|কালকে|পরের\s*দিন|(?<![^\s,])কাল(?![^\s,।?!])|\btomorrow\b|\btmrw\b|\bnext\s*day\b|\ba?gam[ie]+\s*k[ae]+l(?:er|ke)?\b|\bkal\s*ke(?:r)?\b|\bkalker?\b|\bporer\s*din\b|\bkal\b)/i.test(
      message
    )
  ) {
    return { isoDate: addDaysIso(todayIso, 1), explicit: true };
  }

  // Explicit Today / আজকে / ajker
  if (/(আজকের|আজকে|(?<![^\s,])আজ(?![^\s,।?!])|\btoday\b|\bajker?\b|\baaj(?:ke|ker)?\b)/i.test(message)) {
    return { isoDate: todayIso, explicit: false };
  }

  return { isoDate: todayIso, explicit: false };
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 7) return phone;
  return `${digits.slice(0, 5)}***${digits.slice(-3)}`;
}

function extractPhone(text: string): string | null {
  const match = text.match(/(?:\+?88)?01[3-9]\d[\d\s-]{6,9}/);
  if (!match) return null;
  const cleaned = match[0].replace(/[^\d+]/g, "");
  return cleaned.length >= 11 ? cleaned : null;
}

function extractAge(text: string): string | null {
  const bnDigits = text.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
  const labeled = bnDigits.match(/(?:বয়স|age|boyos|boyosh)\s*[:ঃ-]?\s*(\d{1,3})/i);
  if (labeled) return labeled[1];
  const standalone = bnDigits.match(/(?:^|[\s,।])(\d{1,2})\s*(?:বছর|বৎসর|yrs?|years?)?(?:$|[\s,।])/i);
  if (standalone) {
    const val = Number(standalone[1]);
    if (val >= 0 && val <= 115) return String(val);
  }
  return null;
}

function extractPatientName(text: string, phone: string | null, age: string | null): string | null {
  const labeled = text.match(/(?:নাম|name|nam)\s*[:ঃ-]\s*([^\n,]+)/i);
  if (labeled) {
    return labeled[1].trim();
  }
  // Remove phone, age tokens, numbering prefixes
  let cleaned = text;
  if (phone) {
    cleaned = cleaned.replace(/(?:\+?88)?01[3-9]\d[\d\s-]{6,9}/g, " ");
  }
  if (age) {
    cleaned = cleaned.replace(new RegExp(`(?:বয়স|age|boyos|boyosh)?\\s*[:ঃ-]?\\s*${age}\\s*(?:বছর|বৎসর|yrs?|years?)?`, "gi"), " ");
  }
  cleaned = cleaned
    .replace(/(?:মোবাইল|ফোন|নম্বর|phone|mobile|number)\s*[:ঃ-]?/gi, " ")
    .replace(/[০-৯0-9]+\.\s*/g, " ")
    .replace(/[\n,।]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length >= 2 && cleaned.length <= 60) {
    return cleaned;
  }
  return null;
}

function isEnglishQuery(text: string): boolean {
  const hasBangla = /[\u0980-\u09FF]/.test(text);
  if (hasBangla) return false;
  const englishSignals = /\b(which|what|who|when|where|how|doctor|doctors|available|today|tomorrow|appointment|book|address|location|phone|number|schedule|timing|emergency|thank|thanks|hello|hi|list)\b/i;
  const banglishSignals = /\b(aj|aaj|ajke|ajker|aajke|aajker|agami|agamikal|kal|kalke|kalker|porshu|gotokal|kon|ke|bosben|bosbe|thakben|thakbe|kothay|thikana|serial|kivabe|nibo|daw|dao|din|deben|bacha|baccha|shishu|sontan|daktar|kakhon|kokhon|dhonnobad|valo|amar|apnar|betha|bytha|sordi|kashi|jor)\b/i;
  return englishSignals.test(text) && !banglishSignals.test(text);
}

async function loadCombinedDirectory(): Promise<KnowledgeDoctor[]> {
  const map = new Map<string, KnowledgeDoctor>();
  for (const doc of PERMANENT_KNOWLEDGE_DOCTORS) {
    map.set(doc.name.trim(), { ...doc });
  }

  try {
    const dbDoctors = await getDoctors();
    let nextId = PERMANENT_KNOWLEDGE_DOCTORS.length + 1;
    for (const d of dbDoctors) {
      const existing = map.get(d.name.trim());
      if (existing) {
        if (d.chamberDays) existing.recurringDays = d.chamberDays;
        if (d.chamberTime) existing.recurringTime = d.chamberTime;
        if (d.phone) existing.serial = d.phone;
        if (d.scheduleNote) existing.scheduleNote = d.scheduleNote;
      } else {
        map.set(d.name.trim(), {
          id: nextId++,
          name: d.name,
          aliases: [d.name.toLowerCase(), d.department.toLowerCase(), d.specialty.toLowerCase()],
          departmentKey: d.department,
          departmentBn: d.department,
          specialty: d.specialty,
          qualifications:
            d.credentials && d.credentials.length > 0
              ? d.credentials
              : [d.qualification],
          workplace: d.hospitalAddress || HOSPITAL_KNOWLEDGE.addressBn,
          serviceArea: d.bio || d.specialty,
          recurringDays: d.chamberDays || d.availability,
          recurringTime: d.chamberTime || d.availability,
          scheduleNote: d.scheduleNote,
          serial: d.phone || HOSPITAL_KNOWLEDGE.serial,
        });
      }
    }
  } catch {
    // Use permanent directory fallback
  }

  return Array.from(map.values());
}

function findDoctorsByName(query: string, directory: KnowledgeDoctor[]): KnowledgeDoctor[] {
  const q = query.toLowerCase().trim();
  const scored: { doc: KnowledgeDoctor; score: number }[] = [];

  for (const doc of directory) {
    let score = 0;
    const normalizedName = doc.name.toLowerCase().replace(/ডাঃ\s*/g, "").trim();
    if (q.includes(normalizedName) && normalizedName.length > 3) {
      score += 100;
    }

    const nameParts = normalizedName
      .split(/[\s()-]+/)
      .filter((p) => p.length >= 3 && !["মোঃ", "মোহাম্মদ", "রহমান", "ইসলাম", "হোসাইন", "হোসেন", "আহমেদ", "চৌধুরী", "আলম", "হাসান"].includes(p));

    for (const part of nameParts) {
      if (q.includes(part)) score += 35;
    }

    for (const alias of doc.aliases) {
      if (alias.length >= 3 && q.includes(alias.toLowerCase())) {
        // Specific personal names weigh higher than generic specialty words
        const isGeneric = [
          "শিশু", "বাচ্চা", "bacha", "child", "pediatric", "গাইনী", "গাইনি", "gynae",
          "মেডিসিন", "হৃদরোগ", "cardio", "heart", "নিউরো", "neuro", "চর্ম", "যৌন",
          "skin", "derma", "নাক", "কান", "গলা", "ent", "অর্থো", "ortho", "ইউরোলজি",
          "urology", "বক্ষব্যাধি", "chest", "সার্জন", "মাথা", "স্নায়ু", "কিডনি", "হার্ট",
          "প্লাস্টিক", "বার্ন", "ব্রেস্ট", "গ্যাস্ট্রো", "এন্ডোস্কোপি",
        ].includes(alias.toLowerCase());
        score += isGeneric ? 8 : 50;
      }
    }

    if (score >= 30) {
      scored.push({ doc, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  if (scored.length > 0 && scored[0].score >= 45) {
    return [scored[0].doc];
  }
  return scored.map((s) => s.doc);
}

function findDoctorsBySpecialty(query: string, directory: KnowledgeDoctor[]): { label: string; doctors: KnowledgeDoctor[] } | null {
  const q = query.toLowerCase();
  const specialtyGroups: { label: string; keywords: string[]; filter: (d: KnowledgeDoctor) => boolean }[] = [
    {
      label: "শিশু সার্জারি বিভাগ",
      keywords: ["শিশু সার্জারি", "শিশু সার্জন", "pediatric surgery", "child surgeon"],
      filter: (d) => d.departmentKey === "Pediatric Surgery",
    },
    {
      label: "নবজাতক, শিশু ও কিশোররোগ বিভাগ",
      keywords: [
        "শিশু", "বাচ্চা", "নবজাতক", "সন্তান", "ছেলে", "মেয়ে", "খোকা", "খুকু",
        "bacha", "baccha", "shishu", "sontan", "shontan", "chele", "meye",
        "child", "children", "baby", "infant", "kid", "kids", "pediatric", "newborn", "son", "daughter",
      ],
      filter: (d) =>
        d.departmentKey === "Pediatrics & Neonatology" ||
        d.departmentKey === "Pediatric Surgery",
    },
    {
      label: "গাইনি, বন্ধ্যাত্ব ও স্ত্রীরোগ বিভাগ",
      keywords: ["গাইনী", "গাইনি", "স্ত্রীরোগ", "বন্ধ্যাত্ব", "প্রসূতি", "মহিলা ডাক্তার", "gynae", "gyne", "pregnancy", "obstetric"],
      filter: (d) => d.departmentKey === "Gynecology & Obstetrics",
    },
    {
      label: "মেডিসিন ও হৃদরোগ (কার্ডিওলজি) বিভাগ",
      keywords: ["হৃদরোগ", "হার্ট", "কার্ডিওলজি", "heart", "cardio", "chest pain"],
      filter: (d) => d.departmentKey === "Cardiology",
    },
    {
      label: "মেডিসিন ও বক্ষব্যাধি বিভাগ",
      keywords: [
        "বক্ষব্যাধি", "মেডিসিন", "ফুসফুস", "ডায়াবেটিস", "সর্দি", "কাশি", "জ্বর", "ঠান্ডা", "হাঁপানি", "অ্যাজমা",
        "medicine", "chest", "lung", "diabetes", "cold", "cough", "fever",
        "sordi", "shordi", "kashi", "jor", "thanda", "asthma", "flu",
      ],
      filter: (d) =>
        d.departmentKey === "Medicine & Chest" || d.departmentKey === "Cardiology",
    },
    {
      label: "নিউরো-মেডিসিন ও নিউরোসার্জারি বিভাগ",
      keywords: [
        "নিউরো", "মাথা", "স্নায়ু", "মস্তিষ্ক", "মাইগ্রেন", "ঘাড়", "প্যারালাইসিস",
        "neuro", "brain", "headache", "matha", "migraine", "nerve", "stroke",
      ],
      filter: (d) => d.departmentKey === "Neuro-Medicine & Surgery",
    },
    {
      label: "ইউরোলজি বিভাগ",
      keywords: ["ইউরোলজি", "কিডনি", "মূত্র", "প্রোস্টেট", "প্রস্রাব", "urology", "kidney", "urine", "prostate", "prosrat"],
      filter: (d) => d.departmentKey === "Urology",
    },
    {
      label: "চর্ম ও যৌনরোগ বিভাগ",
      keywords: ["চর্ম", "যৌন", "অ্যালার্জি", "চুল", "ত্বক", "চুলকানি", "র‍্যাশ", "skin", "derma", "hair", "allergy", "sexual", "chulkani", "rash", "dad", "khujli"],
      filter: (d) => d.departmentKey === "Dermatology & Venereology",
    },
    {
      label: "নাক, কান ও গলা (ENT) বিভাগ",
      keywords: ["নাক", "কান", "গলা", "ইএনটি", "টনসিল", "সাইনাস", "ent", "ear", "nose", "throat", "kan", "gola", "nak", "tonsil"],
      filter: (d) => d.departmentKey === "ENT",
    },
    {
      label: "অর্থোপেডিক্স (হাড় ও জয়েন্ট) বিভাগ",
      keywords: [
        "অর্থো", "হাড়", "জয়েন্ট", "হাঁটু", "কোমর", "পায়ে ব্যথা", "পায়ের ব্যথা", "পা ব্যথা",
        "হাতে ব্যথা", "পিঠে ব্যথা", "মাজা ব্যথা", "মচকে", "ভেঙে",
        "ortho", "bone", "joint", "fracture", "leg pain", "knee", "back pain",
        "paye betha", "paye bytha", "payer betha", "pa betha", "hatu", "komor", "hate betha", "pithe betha", "haddi", "har",
      ],
      filter: (d) => d.departmentKey === "Orthopedics",
    },
    {
      label: "বার্ন, প্লাস্টিক ও রিকনস্ট্রাকটিভ সার্জারি",
      keywords: ["প্লাস্টিক", "বার্ন", "পোড়া", "plastic", "burn"],
      filter: (d) => d.departmentKey === "Burn & Plastic Surgery",
    },
    {
      label: "ব্রেস্ট ও কোলোরেক্টাল সার্জারি বিভাগ",
      keywords: ["ব্রেস্ট", "কোলোরেক্টাল", "পাইলস", "মহিলা সার্জন", "breast", "colorectal", "general surgery"],
      filter: (d) => d.departmentKey === "General Surgery",
    },
    {
      label: "গ্যাস্ট্রোএন্টারোলজি ও এন্ডোস্কোপি বিভাগ",
      keywords: ["গ্যাস্ট্রো", "লিভার", "এন্ডোস্কোপি", "পেট", "গ্যাস্ট্রিক", "gastro", "liver", "endoscopy", "stomach"],
      filter: (d) =>
        d.name.includes("সাইফুল ইসলাম") || d.specialty.includes("গ্যাস্ট্রো"),
    },
  ];

  for (const group of specialtyGroups) {
    if (group.keywords.some((kw) => q.includes(kw))) {
      const matched = directory.filter(group.filter);
      if (matched.length > 0) {
        return { label: group.label, doctors: matched };
      }
    }
  }
  return null;
}

function formatDoctorProfile(doc: KnowledgeDoctor, focus?: "degree" | "workplace" | "time" | "disease" | "full"): string {
  if (focus === "workplace") {
    return `${doc.name}\nবিশেষজ্ঞতা: ${doc.specialty}\nকর্মস্থল: ${doc.workplace}\nসিরিয়াল: ${doc.serial}`;
  }
  if (focus === "degree") {
    return `${doc.name}\nবিশেষজ্ঞতা: ${doc.specialty}\nযোগ্যতা:\n• ${doc.qualifications.join("\n• ")}\nসিরিয়াল: ${doc.serial}`;
  }
  if (focus === "disease") {
    return `${doc.name}\nবিশেষজ্ঞতা: ${doc.specialty}\nচিকিৎসার ক্ষেত্র: ${doc.serviceArea}\nচেম্বারের সাধারণ সময়সূচি: ${doc.recurringDays}; ${doc.recurringTime}\nসিরিয়াল: ${doc.serial}`;
  }
  if (focus === "time") {
    const noteLine = doc.scheduleNote ? `\nনোট: ${doc.scheduleNote}` : "";
    return `${doc.name}\nবিশেষজ্ঞতা: ${doc.specialty}\nসাধারণ চেম্বার সূচি: ${doc.recurringDays}\nসময়: ${doc.recurringTime}${noteLine}\n(নির্দিষ্ট তারিখে উপস্থিতি নিশ্চিত করতে ${doc.serial} নম্বরে যোগাযোগ করুন।)`;
  }

  const lines = [
    doc.name,
    `বিশেষজ্ঞতা: ${doc.specialty}`,
    `যোগ্যতা: ${doc.qualifications.join(", ")}`,
    `কর্মস্থল: ${doc.workplace}`,
    `চেম্বারের সাধারণ সময়: ${doc.recurringDays}; ${doc.recurringTime}`,
    `সিরিয়াল: ${doc.serial}`,
  ];
  if (doc.scheduleNote) {
    lines.splice(5, 0, `নোট: ${doc.scheduleNote}`);
  }
  return lines.join("\n");
}

function isDoctorAvailableOnWeekday(doc: KnowledgeDoctor, weekdayIndex: number): boolean {
  if (doc.scheduleUnconfirmed) return false;
  const days = doc.recurringDays;
  // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  if (weekdayIndex === 5) {
    return Boolean(doc.fridayOnly) || (days.includes("প্রতিদিন") && !days.includes("শুক্রবার ব্যতীত"));
  }
  if (doc.fridayOnly) return false;
  if (days.includes("প্রতিদিন")) return true;

  const map: Record<number, string[]> = {
    0: ["রবি", "রবিবার", "শনি থেকে বুধ"],
    1: ["সোম", "সোমবার", "শনি থেকে বুধ"],
    2: ["মঙ্গল", "মঙ্গলবার", "শনি থেকে বুধ"],
    3: ["বুধ", "বুধবার", "শনি থেকে বুধ"],
    4: ["বৃহস্পতি", "বৃহস্পতিবার"],
    6: ["শনি", "শনিবার", "শনি থেকে বুধ"],
  };
  return (map[weekdayIndex] || []).some((token) => days.includes(token));
}

export async function processPatientMessage(
  rawMessage: string,
  incomingContext?: ChatContext,
  selectedDate?: string,
  history: ChatHistoryTurn[] = []
): Promise<ChatResponse> {
  const message = rawMessage.trim();
  const ctx: ChatContext = { ...(incomingContext || {}) };
  const isEn = isEnglishQuery(message);

  // Strictly enforce AI subscription / balance billing — NO free AI usage!
  let access;
  try {
    access = await checkAiAccess();
  } catch (err) {
    console.error("AI billing check failed:", err);
    return {
      reply: isEn
        ? "Your balance is low or billing status could not be verified. Please recharge to continue using AI Assistant. (Call: 01895-613801)"
        : "আপনার AI ব্যালেন্স যাচাই করা যায়নি অথবা ব্যালেন্স শেষ হয়ে গেছে। সেবা চালু রাখতে অনুগ্রহ করে রিচার্জ করুন। (কল: 01895-613801)",
      quickReplies: [],
      context: ctx,
      aiProvider: "blocked",
      billingBlocked: true,
      billingReason: "low_balance",
    };
  }

  if (!access.allowed) {
    return {
      reply: isEn ? access.messageEn : access.messageBn,
      quickReplies: [],
      context: ctx,
      aiProvider: "blocked",
      billingBlocked: true,
      billingReason: access.reason || "low_balance",
    };
  }

  // Reserve/deduct balance atomically BEFORE running Gemini or replying
  if (access.shouldChargePerReply) {
    const charged = await chargeAiReply(access.costPerReplyUsd);
    if (!charged) {
      return {
        reply: isEn ? access.messageEn : access.messageBn,
        quickReplies: [],
        context: ctx,
        aiProvider: "blocked",
        billingBlocked: true,
        billingReason: "low_balance",
      };
    }
  }

  return processPatientMessageInternal(
    rawMessage,
    incomingContext,
    selectedDate,
    history
  );
}

async function processPatientMessageInternal(
  rawMessage: string,
  incomingContext?: ChatContext,
  selectedDate?: string,
  history: ChatHistoryTurn[] = []
): Promise<ChatResponse> {
  const message = rawMessage.trim();
  const lower = message.toLowerCase();
  const ctx: ChatContext = { ...(incomingContext || {}) };
  const isEn = isEnglishQuery(message);

  await connectDB().catch(() => { });
  const aiConfig = await AiConfig.findOne({ key: "primary" }).lean().catch(() => null);
  const autoBookingEnabled = aiConfig?.autoBookingEnabled ?? true;
  const dailyListText = aiConfig?.dailyDoctorListText?.trim() || "";
  const dailyListDate = aiConfig?.dailyListDate?.trim() || "";
  const dailyListDay = aiConfig?.dailyListDay?.trim() || "";
  const customKnowledge = aiConfig?.customKnowledgeText?.trim() || "";

  const directory = await loadCombinedDirectory();
  const dhaka = getDhakaNow();

  // 1. EMERGENCY SAFETY CHECK (PART 8 - HIGHEST PRIORITY)
  const emergencyPattern =
    /(তীব্র.*ব্যথা|বুকে.*ব্যথা|শ্বাসকষ্ট|অজ্ঞান|অচেতন|অতিরিক্ত রক্তপাত|রক্তপাত বন্ধ|স্ট্রোক|হার্ট অ্যাটাক|severe chest pain|can't breathe|breathing difficulty|unconscious|uncontrolled bleeding|heart attack|stroke warning|emergency care)/i;
  if (emergencyPattern.test(message)) {
    return {
      reply: isEn
        ? "The symptoms you described may be a medical emergency. Please go to the nearest hospital emergency department immediately or seek urgent local emergency assistance. For hospital contact: 01895-613801."
        : "আপনার বর্ণিত লক্ষণগুলো জরুরি হতে পারে। অনুগ্রহ করে দেরি না করে নিকটস্থ হাসপাতালের জরুরি বিভাগে যান বা স্থানীয় জরুরি সেবার সহায়তা নিন।\n\nহাসপাতাল যোগাযোগ: 01895-613801",
      quickReplies: ["হাসপাতালের ঠিকানা", "আজকের ডাক্তার তালিকা"],
      context: ctx,
    };
  }

  // 2. MEDICAL ADVICE / PRESCRIPTION SAFETY GUARD (PART 8)
  const prescriptionPattern =
    /(কি ওষুধ খাবো|কোন ওষুধ খাবো|ওষুধের নাম|ডোজ কত|prescribe|what medicine should i take|dosage|stop my medicine|ওষুধ বন্ধ)/i;
  if (prescriptionPattern.test(message)) {
    return {
      reply: isEn
        ? "I am an information assistant and cannot diagnose conditions or prescribe medicines or dosages. Please consult a qualified specialist doctor for safe medical advice. I can help you find the right specialist or schedule a chamber visit at Trust One Hospital (01895-613801)."
        : "আমি একজন তথ্য সহায়তাকারী; কোনো রোগ নির্ণয় বা ওষুধের নাম ও ডোজ নির্ধারণ করতে পারি না। নিরাপদ চিকিৎসার জন্য অনুগ্রহ করে সংশ্লিষ্ট বিশেষজ্ঞ চিকিৎসকের পরামর্শ নিন।\n\nআপনি কোন বিভাগের চিকিৎসকের তথ্য বা সিরিয়াল জানতে চান জানালে সাহায্য করতে পারি।",
      quickReplies: ["আজকের ডাক্তার তালিকা", "ডাক্তারের সিরিয়াল নিতে চাই"],
      context: ctx,
    };
  }

  // 3. HUMAN HANDOVER REQUEST (PART 9)
  const humanPattern =
    /(মানুষের সাথে কথা|প্রতিনিধির সাথে|অপারেটর|রিসেপশনিস্ট|human representative|talk to a human|live agent|real person|staff)/i;
  if (humanPattern.test(message)) {
    ctx.human_handover = true;
    return {
      reply:
        "আপনাকে সঠিক তথ্য দিতে বিষয়টি হাসপাতালের দায়িত্বপ্রাপ্ত প্রতিনিধির মাধ্যমে নিশ্চিত করা প্রয়োজন। অনুগ্রহ করে 01895-613801 নম্বরে সরাসরি যোগাযোগ করুন।",
      quickReplies: ["হাসপাতালের ঠিকানা", "আজকের ডাক্তার তালিকা"],
      context: ctx,
    };
  }

  // 4. ACTIVE BOOKING WORKFLOW HANDLING (PART 14, 15, 16, 17, 19)
  if (/(বুকিং বাতিল|cancel booking|বাদ দিন|বাতিল করুন)/i.test(message)) {
    ctx.booking_step = "idle";
    ctx.current_booking_intent = false;
    return {
      reply:
        "বুকিং প্রক্রিয়াটি বাতিল করা হয়েছে। আপনি চাইলে অন্য কোনো চিকিৎসকের তথ্য বা সময়সূচি জানতে পারেন।",
      quickReplies: GREETING_QUICK_REPLIES,
      context: ctx,
    };
  }

  if (ctx.booking_step === "confirm_doctor") {
    if (/(জি|হ্যাঁ|হাঁ|yes|ok|এই ডাক্তারের|চাই|confirm)/i.test(message) && !/(না|অন্য|no|other)/i.test(message)) {
      const activeDoc = directory.find((d) => d.name === ctx.active_doctor_name);
      if (activeDoc?.scheduleUnconfirmed) {
        ctx.booking_step = "idle";
        return {
          reply: `${activeDoc.name}-এর চেম্বারের দিন ও সময় এখনো নিশ্চিত হয়নি। অনুগ্রহ করে সিরিয়াল ও সময় নিশ্চিত করতে 01895-613801 নম্বরে যোগাযোগ করুন।`,
          quickReplies: ["অন্য ডাক্তার নির্বাচন করুন", "আজকের ডাক্তার তালিকা"],
          context: ctx,
        };
      }
      ctx.booking_step = "collect_details";
      ctx.selected_chamber_date = ctx.selected_chamber_date || dhaka.isoDate;
      ctx.selected_chamber_time =
        activeDoc?.recurringTime || "চেম্বারের নির্ধারিত সময়";
      return {
        reply: `জি, ${ctx.active_doctor_name}-এর সিরিয়ালের জন্য অনুগ্রহ করে নিচের তথ্যগুলো দিন:\n১. রোগীর পূর্ণ নাম\n২. রোগীর বয়স\n৩. যোগাযোগের মোবাইল নম্বর\n\n(একই মেসেজে অথবা আলাদাভাবে দিতে পারেন। তথ্যগুলো দেওয়ার পর যাচাই করে পরবর্তী ধাপ জানানো হবে।)`,
        quickReplies: ["বুকিং বাতিল করুন"],
        context: ctx,
      };
    }

    if (/(না|অন্য|no|other)/i.test(message)) {
      ctx.booking_step = "idle";
      ctx.active_doctor_name = undefined;
      ctx.active_doctor_department = undefined;
      return {
        reply:
          "কোন বিভাগের বা কোন চিকিৎসকের সিরিয়াল নিতে চান অনুগ্রহ করে নির্বাচন করুন বা ডাক্তারের নাম লিখুন:",
        quickReplies: DEPT_QUICK_REPLIES,
        context: ctx,
      };
    }
  }

  if (ctx.booking_step === "confirm_summary") {
    if (/(তথ্য সংশোধন|edit|change|সংশোধন)/i.test(message)) {
      ctx.booking_step = "collect_details";
      ctx.patient_name = undefined;
      ctx.patient_age = undefined;
      ctx.patient_phone = undefined;
      return {
        reply: `অনুগ্রহ করে ${ctx.active_doctor_name}-এর সিরিয়ালের জন্য সঠিক তথ্যগুলো আবার দিন:\n১. রোগীর পূর্ণ নাম\n২. রোগীর বয়স\n৩. যোগাযোগের মোবাইল নম্বর`,
        quickReplies: ["বুকিং বাতিল করুন"],
        context: ctx,
      };
    }

    if (/(তথ্য সঠিক|সিরিয়াল চাই|confirm|yes|জি|হ্যাঁ)/i.test(message)) {
      if (!autoBookingEnabled) {
        ctx.booking_step = "idle";
        ctx.booking_status = "PENDING";
        return {
          reply:
            "আপনার তথ্য গ্রহণ করা হয়েছে। তবে সিরিয়ালটি এখনো নিশ্চিত হয়নি। বুকিং নিশ্চিত করার জন্য হাসপাতালের প্রতিনিধির সঙ্গে যোগাযোগ করুন।\n📞 01895-613801",
          quickReplies: ["হাসপাতালের ঠিকানা", "আজকের ডাক্তার তালিকা"],
          context: ctx,
        };
      }

      const doctorName = ctx.active_doctor_name || "কর্তব্যরত বিশেষজ্ঞ";
      const department = ctx.active_doctor_department || "General";
      const appointmentDate = ctx.selected_chamber_date || dhaka.isoDate;
      const timeSlot = ctx.selected_chamber_time || "চেম্বারের নির্ধারিত সময়";
      const patientName = ctx.patient_name || "";
      const patientPhone = ctx.patient_phone || "";
      const patientAge = ctx.patient_age || "";

      const fingerprint = `${doctorName}|${appointmentDate}|${patientPhone}`;
      if (ctx.last_booking_fingerprint === fingerprint && (ctx.booking_status === "CONFIRMED" || ctx.booking_status === "PENDING")) {
        return {
          reply:
            "আপনার এই বুকিংটি ইতিমধ্যেই নিশ্চিত করা হয়েছে। নতুন কোনো পরিবর্তনের জন্য 01895-613801 নম্বরে যোগাযোগ করুন।",
          quickReplies: GREETING_QUICK_REPLIES,
          context: ctx,
        };
      }

      try {
        await connectDB();
        const randomDigits = Math.floor(10000 + Math.random() * 90000);
        const bookingCode = `TOH-${new Date().getFullYear()}-${randomDigits}`;

        // Save booking as PENDING — SMS is sent ONLY when admin confirms the booking!
        await Appointment.create({
          bookingCode,
          patientName,
          patientEmail: "chatbot@trustonehospitalpvt.com",
          patientPhone,
          doctorId: "",
          doctorName,
          department,
          appointmentDate,
          timeSlot,
          notes: `AI Chatbot Booking | বয়স: ${patientAge}`,
          status: "pending",
          smsStatus: "not_configured",
          smsDetail: "Pending admin confirmation — SMS will be sent when marked Confirmed.",
        });

        ctx.booking_step = "confirmed";
        ctx.booking_status = "PENDING";
        ctx.current_booking_intent = false;
        ctx.last_booking_fingerprint = fingerprint;

        const wd = getWeekdayForIso(appointmentDate);

        return {
          reply: `আপনার বুকিং রিকোয়েস্টটি সফলভাবে জমা হয়েছে (স্ট্যাটাস: পেন্ডিং)। ⏳\nরোগীর নাম: ${patientName}\nবয়স: ${patientAge}\nমোবাইল: ${maskPhone(patientPhone)}\nচিকিৎসক: ${doctorName}\nতারিখ: ${formatIsoToDisplayBn(appointmentDate)} (${wd.bn})\nসময়: ${timeSlot}\nবুকিং কোড: ${bookingCode}\n\n📲 হাসপাতাল কর্তৃপক্ষ আপনার সিরিয়াল কনফার্ম করলে সাথে সাথেই আপনার নম্বরে কনফার্মেশন SMS চলে যাবে।\n\nট্রাস্ট ওয়ান হসপিটাল (প্রা.)\nসিরিয়াল ও তথ্য: 01895-613801`,
          quickReplies: ["আজকের ডাক্তার তালিকা", "হাসপাতালের ঠিকানা"],
          context: ctx,
          booking: {
            bookingCode,
            doctorName,
            date: appointmentDate,
            time: timeSlot,
            smsStatus: "not_configured",
          },
        };
      } catch (err) {
        console.error("Chatbot booking error:", err);
        ctx.booking_step = "idle";
        ctx.booking_status = "FAILED";
        return {
          reply:
            "দুঃখিত, এই মুহূর্তে আপনার সিরিয়ালটি নিশ্চিত করা সম্ভব হয়নি। অনুগ্রহ করে 01895-613801 নম্বরে যোগাযোগ করুন।",
          quickReplies: ["হাসপাতালের ঠিকানা", "আজকের ডাক্তার তালিকা"],
          context: ctx,
        };
      }
    }
    // If the user switched to a completely different question (not confirm/edit/cancel), release the stale confirm_summary state!
    ctx.booking_step = "idle";
  }

  if (ctx.booking_step === "collect_details") {
    const foundDate = extractRequestedDate(message, dhaka.isoDate);
    if (foundDate.explicit) {
      ctx.selected_chamber_date = foundDate.isoDate;
    }
    const cleanedForParse = foundDate.explicit
      ? message
        .replace(/[০-৯0-9]{4}[/-][০-৯0-9]{1,2}[/-][০-৯0-9]{1,2}/g, " ")
        .replace(/[০-৯0-9]{1,2}[/-][০-৯0-9]{1,2}[/-][০-৯0-9]{4}/g, " ")
        .replace(/(আগাম[ীি]\s*কাল(?:ের)?|পরশু(?:দিন)?|গত\s*কাল|কালকের|কালকে|\btomorrow\b|\btmrw\b|\byesterday\b|\ba?gam[ie]+\s*k[ae]+l(?:er|ke)?\b|\bkalker?\b|\bkal\b|\bporshu(?:din)?\b|\bgoto\s*kal\b)/gi, " ")
      : message;

    const foundPhone = extractPhone(cleanedForParse);
    const foundAge = extractAge(cleanedForParse);
    const foundName = extractPatientName(cleanedForParse, foundPhone, foundAge);

    if (foundPhone) ctx.patient_phone = foundPhone;
    if (foundAge) ctx.patient_age = foundAge;
    if (foundName && !ctx.patient_name) ctx.patient_name = foundName;

    const missing: string[] = [];
    if (!ctx.patient_name) missing.push("রোগীর পূর্ণ নাম");
    if (!ctx.patient_age) missing.push("রোগীর বয়স");
    if (!ctx.patient_phone) missing.push("যোগাযোগের মোবাইল নম্বর (যেমন: 018XXXXXXXX)");

    if (missing.length > 0) {
      return {
        reply: `ধন্যবাদ। ${ctx.active_doctor_name ? `${ctx.active_doctor_name}-এর ` : ""}বুকিং সম্পন্ন করতে অনুগ্রহ করে নিচের বাকি তথ্যটুকু দিন:\n• ${missing.join("\n• ")}`,
        quickReplies: ["বুকিং বাতিল করুন"],
        context: ctx,
      };
    }

    // All required info received (Name + Age + Phone): IMMEDIATELY save to MongoDB & send SMS!
    const doctorName = ctx.active_doctor_name || "কর্তব্যরত বিশেষজ্ঞ";
    const department = ctx.active_doctor_department || "General";
    const chamberDate = ctx.selected_chamber_date || selectedDate || dhaka.isoDate;
    const chamberWd = getWeekdayForIso(chamberDate);
    const chamberTime = ctx.selected_chamber_time || "চেম্বারের নির্ধারিত সময়";
    const patientName = ctx.patient_name || "";
    const patientAge = ctx.patient_age || "";
    const patientPhone = ctx.patient_phone || "";

    if (!autoBookingEnabled) {
      ctx.booking_step = "idle";
      ctx.booking_status = "PENDING";
      return {
        reply:
          "আপনার তথ্য গ্রহণ করা হয়েছে। তবে অনলাইন অটো-বুকিং বন্ধ রয়েছে; নিশ্চিত করতে 01895-613801 নম্বরে যোগাযোগ করুন।",
        quickReplies: ["হাসপাতালের ঠিকানা", "আজকের ডাক্তার তালিকা"],
        context: ctx,
      };
    }

    const fingerprint = `${doctorName}|${chamberDate}|${patientPhone}`;
    if (ctx.last_booking_fingerprint === fingerprint && (ctx.booking_status === "CONFIRMED" || ctx.booking_status === "PENDING")) {
      return {
        reply:
          "আপনার এই বুকিংটি ইতিমধ্যেই নিশ্চিত করা হয়েছে। নতুন কোনো পরিবর্তনের জন্য 01895-613801 নম্বরে যোগাযোগ করুন।",
        quickReplies: GREETING_QUICK_REPLIES,
        context: ctx,
      };
    }

    try {
      await connectDB();
      const randomDigits = Math.floor(10000 + Math.random() * 90000);
      const bookingCode = `TOH-${new Date().getFullYear()}-${randomDigits}`;

      // Save booking as PENDING — SMS is sent ONLY when admin confirms the booking!
      await Appointment.create({
        bookingCode,
        patientName,
        patientEmail: "chatbot@trustonehospitalpvt.com",
        patientPhone,
        doctorId: "",
        doctorName,
        department,
        appointmentDate: chamberDate,
        timeSlot: chamberTime,
        notes: `AI Chatbot Booking | বয়স: ${patientAge}`,
        status: "pending",
        smsStatus: "not_configured",
        smsDetail: "Pending admin confirmation — SMS will be sent when marked Confirmed.",
      });

      ctx.booking_step = "confirmed";
      ctx.booking_status = "PENDING";
      ctx.current_booking_intent = false;
      ctx.last_booking_fingerprint = fingerprint;

      return {
        reply: `আপনার বুকিং রিকোয়েস্টটি সফলভাবে জমা হয়েছে (স্ট্যাটাস: পেন্ডিং)। ⏳\nরোগীর নাম: ${patientName}\nবয়স: ${patientAge}\nমোবাইল: ${maskPhone(patientPhone)}\nচিকিৎসক: ${doctorName}\nতারিখ: ${formatIsoToDisplayBn(chamberDate)} (${chamberWd.bn})\nসময়: ${chamberTime}\nবুকিং কোড: ${bookingCode}\n\n📲 হাসপাতাল কর্তৃপক্ষ আপনার সিরিয়াল কনফার্ম করলে সাথে সাথেই আপনার নম্বরে কনফার্মেশন SMS চলে যাবে।\n\nট্রাস্ট ওয়ান হসপিটাল (প্রা.)\nসিরিয়াল ও তথ্য: 01895-613801`,
        quickReplies: ["আজকের ডাক্তার তালিকা", "হাসপাতালের ঠিকানা"],
        context: ctx,
        booking: {
          bookingCode,
          doctorName,
          date: chamberDate,
          time: chamberTime,
          smsStatus: "not_configured",
        },
      };
    } catch (err) {
      console.error("Chatbot instant booking error:", err);
      ctx.booking_step = "idle";
      ctx.booking_status = "FAILED";
      return {
        reply:
          "দুঃখিত, এই মুহূর্তে ডাটাবেজে সিরিয়ালটি সংরক্ষণ করা সম্ভব হয়নি। অনুগ্রহ করে 01895-613801 নম্বরে যোগাযোগ করুন।",
        quickReplies: ["হাসপাতালের ঠিকানা", "আজকের ডাক্তার তালিকা"],
        context: ctx,
      };
    }
  }

  // 5. PRIMARY SMART GEMINI AI (answers naturally in its own words using live DB context & conversation history!)
  // Runs after emergency/prescription safety guards and active booking flow confirmation.
  const isActiveBookingStep = false;
  const wantsExactBookingAction =
    /(এই ডাক্তারের সিরিয়াল|সিরিয়াল বুক করতে চাই|সিরিয়াল নিতে চাই|সিরিয়াল দিন|সিরিয়াল লাগবে|সিরিয়াল দিতে চাচ্ছি|সিরিয়াল দেবো|বুক করতে চাই|অ্যাপয়েন্টমেন্ট নিতে চাই|book appointment|serial nibo|serial den|serial lagbe|serial dite chai|want to book|yes.*book)/i.test(
      message
    );

  if (isGeminiConfigured() && !isActiveBookingStep && !wantsExactBookingAction) {
    const messageDatePre = extractRequestedDate(message, dhaka.isoDate);
    const validSelectedPre =
      selectedDate && /^\d{4}-\d{2}-\d{2}$/.test(selectedDate)
        ? selectedDate
        : undefined;
    const reqDatePre = messageDatePre.explicit
      ? messageDatePre.isoDate
      : validSelectedPre || dhaka.isoDate;

    const [savedForDate, upcomingLists, activeNotices, dbServices] =
      await Promise.all([
        DailyDoctorList.findOne({ date: reqDatePre, published: true })
          .lean()
          .catch(() => null),
        DailyDoctorList.find({ published: true, date: { $gte: dhaka.isoDate } })
          .sort({ date: 1 })
          .limit(7)
          .select("date entries note")
          .lean()
          .catch(() => []),
        Notice.find({
          active: true,
          startDate: { $lte: dhaka.isoDate },
          endDate: { $gte: dhaka.isoDate },
        })
          .sort({ priority: -1 })
          .limit(5)
          .lean()
          .catch(() => []),
        Service.find().select("title department shortDescription").limit(12).lean().catch(() => []),
      ]);

    const requestedDailyListText =
      savedForDate &&
        Array.isArray(savedForDate.entries) &&
        savedForDate.entries.length > 0
        ? formatDailyListEntriesForAi(savedForDate.entries, isEn ? "en" : "bn") +
        (savedForDate.note ? `\nনোট: ${savedForDate.note}` : "")
        : "";

    const savedDatesSummary = upcomingLists
      .map((u) => {
        const wd = getWeekdayForIso(u.date);
        return `${u.date} (${formatIsoToDisplayEn(u.date)}, ${wd.bn}/${wd.en}): ${u.entries?.length || 0} doctors`;
      })
      .join("\n");

    const activeNoticesText = activeNotices
      .map((n) => `- ${n.textBn}${n.textEn ? ` (${n.textEn})` : ""}`)
      .join("\n");

    const servicesText = dbServices
      .map((s) => `- ${s.title} (${s.department}): ${s.shortDescription}`)
      .join("\n");

    const smartResult = await generateGeminiSmartReply({
      userMessage: message,
      history,
      todayIso: dhaka.isoDate,
      requestedIso: reqDatePre,
      requestedDailyListText,
      savedDatesSummary,
      activeNoticesText,
      servicesText,
      customKnowledge,
      directory,
      activeDoctorName: ctx.active_doctor_name,
    });

    if (smartResult) {
      // Remember discussed doctor from EITHER the user's message OR Gemini's reply!
      const mentionedByUser = findDoctorsByName(message, directory);
      const mentionedByAi =
        mentionedByUser.length === 1
          ? mentionedByUser
          : findDoctorsByName(smartResult.reply, directory);
      if (mentionedByAi.length === 1) {
        ctx.active_doctor_name = mentionedByAi[0].name;
        ctx.active_doctor_department = mentionedByAi[0].departmentBn;
        ctx.last_discussed_doctor = mentionedByAi[0].name;
      }

      return {
        reply: smartResult.reply.replace(/\*\*/g, ""),
        quickReplies:
          smartResult.quickReplies.length > 0
            ? smartResult.quickReplies
            : GREETING_QUICK_REPLIES,
        context: ctx,
        aiProvider: "gemini",
      };
    }
  }

  // 5b. DEVELOPER INFO CHECK (fallback path)
  if (/(developer|কে বানিয়েছে|ডেভেলপার|omar faruk|alposoft)/i.test(message)) {
    return {
      reply: `এই ওয়েবসাইট ও অটোমেশন সিস্টেমের ডেভেলপার: ${DEVELOPER_INFO.name}\n🌐 ওয়েবসাইট: ${DEVELOPER_INFO.url}`,
      quickReplies: GREETING_QUICK_REPLIES,
      context: ctx,
    };
  }

  // 6. GREETINGS (PART 4.1)
  if (/^(hi|hello|hey|হ্যালো|হাই|সালাম|আসসালামু আলাইকুম|assalamu alaikum|salam)[\s!.,?]*$/i.test(lower)) {
    return {
      reply: isEn
        ? "Assalamu Alaikum! Welcome to Trust One Hospital (Pvt.), Maijdee, Noakhali. 🏥\nHow may I assist you today? You can ask about today's specialist doctors, chamber schedules, doctor qualifications, or appointment serials."
        : "আসসালামু আলাইকুম! ট্রাস্ট ওয়ান হসপিটাল (প্রা.)-এ আপনাকে স্বাগতম। 🏥\nআপনাকে কীভাবে সহযোগিতা করতে পারি? আজকের বিশেষজ্ঞ চিকিৎসকদের তালিকা, চেম্বারের সময়সূচি, চিকিৎসকের তথ্য অথবা সিরিয়াল সংক্রান্ত তথ্য জানতে চাইলে বলুন।",
      quickReplies: GREETING_QUICK_REPLIES,
      context: ctx,
    };
  }

  // 7. THANKS (PART 4.2)
  if (/^(ধন্যবাদ|thanks|thank you|tnx|thx|শুভকামনা|জাজাকাল্লাহ)[\s!.,]*$/i.test(lower)) {
    return {
      reply: isEn
        ? "You are welcome. Trust One Hospital wishes you good health."
        : "আপনাকে স্বাগতম। ট্রাস্ট ওয়ান হসপিটালের পক্ষ থেকে আপনার সুস্বাস্থ্য কামনা করছি।",
      quickReplies: ["আজকের ডাক্তার তালিকা", "ডাক্তারের সিরিয়াল নিতে চাই"],
      context: ctx,
    };
  }

  // 8. LOCATION / ADDRESS / GOOGLE MAPS (PART 4.3)
  if (/(আপনারা কোথায়|কোথায়|ঠিকানা|লোকেশন|ম্যাপ|গুগল ম্যাপ|address|location|google map|map|directions|where are you|thikana|kothay|হাসপাতালের ঠিকানা)/i.test(message)) {
    return {
      reply: isEn
        ? `Welcome to ${HOSPITAL_KNOWLEDGE.nameEn}.\n📍 Address: ${HOSPITAL_KNOWLEDGE.addressEn}\n🗺️ Google Maps: ${HOSPITAL_KNOWLEDGE.googleMapsUrl}\n📌 Plus Code: ${HOSPITAL_KNOWLEDGE.plusCode}\n📞 Serial & Info: ${HOSPITAL_KNOWLEDGE.serial}`
        : `ট্রাস্ট ওয়ান হসপিটাল (প্রা.)-এ আপনাকে স্বাগতম।\n📍 ঠিকানা: ${HOSPITAL_KNOWLEDGE.addressBn}\n🗺️ গুগল ম্যাপ লোকেশন: ${HOSPITAL_KNOWLEDGE.googleMapsUrl}\n📌 Plus Code: ${HOSPITAL_KNOWLEDGE.plusCode}\n📞 সিরিয়াল ও তথ্য: ${HOSPITAL_KNOWLEDGE.serial}`,
      quickReplies: ["আজকের ডাক্তার তালিকা", "ডাক্তারের সিরিয়াল নিতে চাই"],
      context: ctx,
    };
  }

  // 9. PHONE NUMBER (PART 4.4)
  if (/(ফোন নম্বর|মোবাইল নম্বর|হটলাইন|যোগাযোগ নম্বর|phone number|contact number|hotline|call number)/i.test(message)) {
    return {
      reply: `ট্রাস্ট ওয়ান হসপিটালের সিরিয়াল ও তথ্যের জন্য যোগাযোগ করুন:\n📞 ${HOSPITAL_KNOWLEDGE.serial}`,
      quickReplies: ["ডাক্তারের সিরিয়াল নিতে চাই", "হাসপাতালের ঠিকানা"],
      context: ctx,
    };
  }

  // 10. QUICK ACTION: "এই ডাক্তারের সিরিয়াল নিন" / "হ্যাঁ, সিরিয়াল বুক করতে চাই" / "সিরিয়াল নিতে চাই"
  const wantsBooking =
    /(এই ডাক্তারের সিরিয়াল|সিরিয়াল বুক করতে চাই|সিরিয়াল নিতে চাই|সিরিয়াল দিন|সিরিয়াল লাগবে|সিরিয়াল দিতে চাচ্ছি|সিরিয়াল দেবো|বুক করতে চাই|অ্যাপয়েন্টমেন্ট নিতে চাই|book appointment|serial nibo|serial den|serial lagbe|serial dite chai|want to book|yes.*book)/i.test(
      message
    );

  // Recover active doctor from last assistant message in history if context missed it
  if (!ctx.active_doctor_name && history.length > 0) {
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i].role === "assistant") {
        const fromHistory = findDoctorsByName(history[i].text, directory);
        if (fromHistory.length === 1) {
          ctx.active_doctor_name = fromHistory[0].name;
          ctx.active_doctor_department = fromHistory[0].departmentBn;
          ctx.last_discussed_doctor = fromHistory[0].name;
          break;
        }
      }
    }
  }

  // Check if message mentions a specific doctor
  const matchedByName = findDoctorsByName(message, directory);
  if (matchedByName.length === 1) {
    const doc = matchedByName[0];
    ctx.active_doctor_name = doc.name;
    ctx.active_doctor_department = doc.departmentBn;
    ctx.last_discussed_doctor = doc.name;

    if (wantsBooking) {
      if (doc.scheduleUnconfirmed) {
        return {
          reply: `${doc.name}-এর চেম্বারের দিন ও সময় এখনো নিশ্চিত নয়। সিরিয়াল ও সময় জানতে অনুগ্রহ করে ${doc.serial} নম্বরে যোগাযোগ করুন।`,
          quickReplies: ["অন্য ডাক্তার নির্বাচন করুন", "আজকের ডাক্তার তালিকা"],
          context: ctx,
        };
      }
      ctx.current_booking_intent = true;
      ctx.booking_step = "collect_details";
      ctx.selected_chamber_date = dhaka.isoDate;
      ctx.selected_chamber_time = doc.recurringTime;
      return {
        reply: `জি, ${doc.name}-এর সিরিয়ালের জন্য অনুগ্রহ করে নিচের তথ্যগুলো দিন:\n১. রোগীর পূর্ণ নাম\n২. রোগীর বয়স\n৩. যোগাযোগের মোবাইল নম্বর\n\nতথ্যগুলো দেওয়ার পর বুকিংয়ের তথ্য যাচাই করে পরবর্তী ধাপ জানানো হবে।`,
        quickReplies: ["বুকিং বাতিল করুন"],
        context: ctx,
      };
    }

    let focus: "degree" | "workplace" | "time" | "disease" | "full" = "full";
    if (/(ডিগ্রি|যোগ্যতা|qualification|degree)/i.test(message)) focus = "degree";
    else if (/(কোথায় কর্মরত|কর্মস্থল|কাজ করেন|workplace|hospital)/i.test(message)) focus = "workplace";
    else if (/(কখন বসবেন|সময়|চেম্বার|time|schedule|kokhon|kakhon)/i.test(message)) focus = "time";
    else if (/(কী কী রোগ|কি রোগ|কিসের ডাক্তার|রোগ দেখেন|bachader|treat|disease)/i.test(message)) focus = "disease";

    return {
      reply: formatDoctorProfile(doc, focus),
      quickReplies: DOCTOR_QUICK_REPLIES,
      context: ctx,
    };
  }

  // Context-aware booking when patient already discussed a doctor!
  // Go STRAIGHT to collecting patient name, age, date, and phone (never ask "which doctor?" again!)
  if (wantsBooking) {
    if (ctx.active_doctor_name) {
      const activeDoc = directory.find((d) => d.name === ctx.active_doctor_name);
      if (activeDoc?.scheduleUnconfirmed) {
        return {
          reply: `${activeDoc.name}-এর চেম্বারের দিন ও সময় এখনো নিশ্চিত নয়। অনুগ্রহ করে ${activeDoc.serial} নম্বরে যোগাযোগ করুন।`,
          quickReplies: ["অন্য ডাক্তার নির্বাচন করুন", "আজকের ডাক্তার তালিকা"],
          context: ctx,
        };
      }
      const targetDate =
        selectedDate && /^\d{4}-\d{2}-\d{2}$/.test(selectedDate)
          ? selectedDate
          : dhaka.isoDate;
      const targetWd = getWeekdayForIso(targetDate);
      ctx.current_booking_intent = true;
      ctx.booking_step = "collect_details";
      ctx.selected_chamber_date = targetDate;
      ctx.selected_chamber_time =
        activeDoc?.recurringTime || "চেম্বারের নির্ধারিত সময়";
      return {
        reply: `জি, ${ctx.active_doctor_name}-এর সিরিয়ালের জন্য অনুগ্রহ করে নিচের তথ্যগুলো দিন:\n১. রোগীর পূর্ণ নাম\n২. রোগীর বয়স\n৩. পছন্দসই তারিখ (ডিফল্ট: ${formatIsoToDisplayBn(targetDate)}, ${targetWd.bn})\n৪. মোবাইল নম্বর (কনফার্মেশন SMS যাবে)\n\n(একই মেসেজে লিখতে পারেন, যেমন: রহিম, ২৫, ${formatIsoToDisplayBn(targetDate)}, 018XXXXXXXX)`,
        quickReplies: ["বুকিং বাতিল করুন"],
        context: ctx,
      };
    }

    return {
      reply:
        "জি, অবশ্যই। আপনি কোন বিভাগের বা কোন চিকিৎসকের সিরিয়াল নিতে চান? নিচ থেকে বিভাগ নির্বাচন করুন অথবা চিকিৎসকের নাম লিখুন।",
      quickReplies: DEPT_QUICK_REPLIES,
      context: ctx,
    };
  }

  // Context-aware "চেম্বারের সময় দেখুন" for active doctor
  if (/(চেম্বারের সময় দেখুন|উনি কখন বসবেন|তার সময়|his time|her time)/i.test(message) && ctx.active_doctor_name) {
    const activeDoc = directory.find((d) => d.name === ctx.active_doctor_name);
    if (activeDoc) {
      return {
        reply: formatDoctorProfile(activeDoc, "time"),
        quickReplies: DOCTOR_QUICK_REPLIES,
        context: ctx,
      };
    }
  }

  // "অন্য ডাক্তার নির্বাচন করুন"
  if (/(অন্য ডাক্তার নির্বাচন করুন|choose another doctor)/i.test(message)) {
    ctx.active_doctor_name = undefined;
    ctx.active_doctor_department = undefined;
    ctx.booking_step = "idle";
    return {
      reply: "কোন বিভাগের বিশেষজ্ঞ চিকিৎসক দেখতে চান নির্বাচন করুন বা ডাক্তারের নাম লিখুন:",
      quickReplies: DEPT_QUICK_REPLIES,
      context: ctx,
    };
  }

  // 11. HOW TO TAKE SERIAL (PART 7.6)
  if (/(সিরিয়াল কীভাবে|কিভাবে সিরিয়াল|how to book|how to get serial)/i.test(message)) {
    return {
      reply:
        "চিকিৎসকের সিরিয়াল ও চেম্বার-সংক্রান্ত তথ্যের জন্য ট্রাস্ট ওয়ান হসপিটালে যোগাযোগ করুন অথবা এখানে সরাসরি অনলাইনে সিরিয়াল নিতে পারেন।\n📞 সিরিয়াল নম্বর: 01895-613801\n\nআপনি কোন চিকিৎসকের সিরিয়াল নিতে চান জানালে, তাঁর তালিকাভুক্ত চেম্বার-সংক্রান্ত তথ্য জানাতে পারি।",
      quickReplies: ["ডাক্তারের সিরিয়াল নিতে চাই", "আজকের ডাক্তার তালিকা"],
      context: ctx,
    };
  }

  // 12. TODAY'S / SPECIFIC DATE DOCTOR LIST (Checks DailyDoctorList DB first with EXACT calendar date!)
  const messageDate = extractRequestedDate(message, dhaka.isoDate);
  const validSelectedDate =
    selectedDate && /^\d{4}-\d{2}-\d{2}$/.test(selectedDate)
      ? selectedDate
      : undefined;
  const requestedDate = messageDate.explicit
    ? messageDate
    : validSelectedDate
      ? { isoDate: validSelectedDate, explicit: validSelectedDate !== dhaka.isoDate }
      : messageDate;

  const asksTodayList =
    messageDate.explicit ||
    /(আজ কোন|আজকের ডাক্তার|আজ কে কে|আজকে কোন|ajke kon|ajke ke|today.*doctor|available today|চেম্বারের সময় জানতে চাই|chamber timing|doctor.*list|ডাক্তার.*তালিকা|সকল ডাক্তার|সব ডাক্তার|তারিখের ডাক্তার)/i.test(
      message
    );

  // Load live DailyDoctorList from MongoDB for the EXACT requested date
  const savedDailyList = await DailyDoctorList.findOne({
    date: requestedDate.isoDate,
    published: true,
  })
    .lean()
    .catch(() => null);

  if (savedDailyList && Array.isArray(savedDailyList.entries) && savedDailyList.entries.length > 0) {
    const formattedEntries = formatDailyListEntriesForAi(
      savedDailyList.entries,
      isEn ? "en" : "bn"
    );

    if (asksTodayList) {
      const wd = getWeekdayForIso(requestedDate.isoDate);
      const headerDate = isEn
        ? `${formatIsoToDisplayEn(requestedDate.isoDate)} (${wd.en})`
        : `${formatIsoToDisplayBn(requestedDate.isoDate)} (${wd.bn})`;
      const noteLine = savedDailyList.note ? `\n\n📌 ${savedDailyList.note}` : "";
      const hotline = savedDailyList.footerPhone || HOSPITAL_KNOWLEDGE.serial;

      return {
        reply: isEn
          ? `Sure! 😊\nSpecialist doctors scheduled at Trust One Hospital on ${headerDate}:\n\n${formattedEntries}${noteLine}\n\n📞 Serial / Appointment: ${hotline}\nType a doctor's name to view details or book a serial.`
          : `জি, অবশ্যই। 😊\n${headerDate} ট্রাস্ট ওয়ান হসপিটালে যে সকল বিশেষজ্ঞ ডাক্তারগণ চেম্বার করবেন:\n\n${formattedEntries}${noteLine}\n\n📞 সিরিয়ালের জন্য: ${hotline}\nআপনি চাইলে নির্দিষ্ট কোনো চিকিৎসকের নাম লিখে বিস্তারিত জানতে বা সিরিয়াল নিতে পারেন।`,
        quickReplies: isEn
          ? ["I want to book a doctor", "Hospital address"]
          : ["ডাক্তারের সিরিয়াল নিতে চাই", "হাসপাতালের ঠিকানা"],
        context: ctx,
      };
    }
  }

  if (asksTodayList) {
    // Priority 2: Legacy Admin AiConfig daily list text — ONLY if its saved date EXACTLY matches requestedDate!
    const legacyIso = normalizeDisplayDateToIso(dailyListDate);
    if (dailyListText && legacyIso === requestedDate.isoDate) {
      const wd = getWeekdayForIso(requestedDate.isoDate);
      const headerDate = isEn
        ? formatIsoToDisplayEn(requestedDate.isoDate)
        : formatIsoToDisplayBn(requestedDate.isoDate);
      const headerDay = isEn ? wd.en : dailyListDay || wd.bn;
      return {
        reply: isEn
          ? `Sure! 😊\nTrust One Hospital daily list for ${headerDate} (${headerDay}):\n\n${dailyListText}\n\nSerial: ${HOSPITAL_KNOWLEDGE.serial}`
          : `জি, অবশ্যই। 😊\n${headerDate} (${headerDay}) ট্রাস্ট ওয়ান হসপিটালের সর্বশেষ দৈনিক তালিকা:\n\n${dailyListText}\n\nসিরিয়ালের জন্য: ${HOSPITAL_KNOWLEDGE.serial}\nআপনি চাইলে নির্দিষ্ট কোনো চিকিৎসকের নাম লিখে বিস্তারিত জানতে বা সিরিয়াল নিতে পারেন।`,
        quickReplies: ["ডাক্তারের সিরিয়াল নিতে চাই", "হাসপাতালের ঠিকানা"],
        context: ctx,
      };
    }

    // Check which upcoming dates DO have saved daily lists so we can offer quick-reply chips!
    const upcomingLists = await DailyDoctorList.find({
      published: true,
      date: { $gte: dhaka.isoDate },
    })
      .sort({ date: 1 })
      .limit(3)
      .select("date")
      .lean()
      .catch(() => []);

    const dateQuickReplies = upcomingLists.map((item) =>
      isEn
        ? `${formatIsoToDisplayEn(item.date)} doctors list`
        : `${formatIsoToDisplayBn(item.date)} তারিখের ডাক্তার তালিকা`
    );

    // Fallback: Target date's recurring schedule from directory (transparently noting confirmation)
    const targetWd = getWeekdayForIso(requestedDate.isoDate);
    const targetDisplay = isEn
      ? `${formatIsoToDisplayEn(requestedDate.isoDate)} (${targetWd.en})`
      : `${formatIsoToDisplayBn(requestedDate.isoDate)} (${targetWd.bn})`;

    const todaysRecurring = directory.filter((d) =>
      isDoctorAvailableOnWeekday(d, targetWd.index)
    );
    const listText = todaysRecurring
      .slice(0, 12)
      .map(
        (d, idx) =>
          `${idx + 1}. ${d.name} — ${d.specialty}\n🕒 ${isEn ? "Regular timing" : "সাধারণ সময়"}: ${d.recurringTime}`
      )
      .join("\n\n");

    const availableHint =
      upcomingLists.length > 0
        ? isEn
          ? `\n\n📅 Saved daily lists available for: ${upcomingLists.map((u) => formatIsoToDisplayEn(u.date)).join(", ")}`
          : `\n\n📅 সংরক্ষিত দৈনিক তালিকা পাওয়া গেছে: ${upcomingLists.map((u) => formatIsoToDisplayBn(u.date)).join(", ")}`
        : "";

    return {
      reply: isEn
        ? `A dedicated daily list for ${targetDisplay} has not been published yet. Based on our regular schedule, specialists available on ${targetWd.en}:\n\n${listText}${availableHint}\n\n(Please call ${HOSPITAL_KNOWLEDGE.serial} to confirm attendance for that date.)`
        : `${targetDisplay} তারিখের আলাদা দৈনিক উপস্থিতি তালিকা এখনো আপলোড হয়নি। তবে আমাদের নিয়মিত সময়সূচি অনুযায়ী ${targetWd.bn} যেসব বিশেষজ্ঞ চিকিৎসকের চেম্বার রয়েছে:\n\n${listText}${availableHint}\n\n(নির্দিষ্ট দিনের উপস্থিতি নিশ্চিত করতে ${HOSPITAL_KNOWLEDGE.serial} নম্বরে যোগাযোগ করার অনুরোধ রইলো।)\nকোনো নির্দিষ্ট চিকিৎসকের নাম লিখলে তাঁর বিস্তারিত ও সিরিয়াল নিতে পারবেন।`,
      quickReplies:
        dateQuickReplies.length > 0
          ? [...dateQuickReplies, "ডাক্তারের সিরিয়াল নিতে চাই"]
          : ["ডাক্তারের সিরিয়াল নিতে চাই", "শিশু ডাক্তার", "গাইনি ডাক্তার", "মেডিসিন ও হৃদরোগ"],
      context: ctx,
    };
  }

  // 13. SPECIALTY / DEPARTMENT LOOKUP (PART 7.2 & 7.7)
  const specialtyMatch = findDoctorsBySpecialty(message, directory);
  if (specialtyMatch) {
    if (specialtyMatch.doctors.length === 1) {
      const onlyDoc = specialtyMatch.doctors[0];
      ctx.active_doctor_name = onlyDoc.name;
      ctx.active_doctor_department = onlyDoc.departmentBn;
      ctx.last_discussed_doctor = onlyDoc.name;
      return {
        reply: formatDoctorProfile(onlyDoc, "full"),
        quickReplies: DOCTOR_QUICK_REPLIES,
        context: ctx,
      };
    }

    const formatted = specialtyMatch.doctors
      .map(
        (d, idx) =>
          `${idx + 1}. ${d.name}\nবিশেষজ্ঞতা: ${d.specialty}\n🕒 সাধারণ সময়: ${d.recurringDays}; ${d.recurringTime}`
      )
      .join("\n\n");

    return {
      reply: `${specialtyMatch.label}-এ আমাদের তালিকাভুক্ত বিশেষজ্ঞ চিকিৎসকবৃন্দ:\n\n${formatted}\n\nসিরিয়াল: ${HOSPITAL_KNOWLEDGE.serial}\nযেকোনো চিকিৎসকের নাম লিখলে তাঁর ডিগ্রি, কর্মস্থল ও সিরিয়াল নিতে পারবেন।`,
      quickReplies: [
        ...specialtyMatch.doctors.slice(0, 2).map((d) => d.name),
        "আজকের ডাক্তার তালিকা",
      ],
      context: ctx,
    };
  }

  // 14. SAFE FALLBACK / HUMAN HANDOVER (when Gemini key is not set or unavailable)
  return {
    reply:
      "আমি মূলত ট্রাস্ট ওয়ান হসপিটাল (প্রা.)-এর বিশেষজ্ঞ চিকিৎসক, চেম্বারের সময়সূচি, সিরিয়াল ও হাসপাতালের তথ্য নিয়ে সহায়তা করে থাকি। আপনাকে আরও সঠিক তথ্য দিতে বিষয়টি হাসপাতালের প্রতিনিধির মাধ্যমে নিশ্চিত করা প্রয়োজন হতে পারে।\n📞 যোগাযোগ: 01895-613801",
    quickReplies: GREETING_QUICK_REPLIES,
    context: ctx,
    aiProvider: "fallback",
  };
}
