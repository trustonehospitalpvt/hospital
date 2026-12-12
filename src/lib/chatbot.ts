import {
  DEVELOPER_INFO,
  HOSPITAL_KNOWLEDGE,
  MASTER_SYSTEM_PROMPT,
  PERMANENT_KNOWLEDGE_DOCTORS,
  type KnowledgeDoctor,
} from "@/lib/ai-knowledge";
import { getDoctors } from "@/lib/data";
import { connectDB } from "@/lib/mongodb";
import AiConfig from "@/models/AiConfig";
import Appointment from "@/models/Appointment";
import { sendAppointmentBookingSms } from "@/lib/sms";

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
  const now = new Date();
  const dhakaDate = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Dhaka" })
  );
  const dd = String(dhakaDate.getDate()).padStart(2, "0");
  const mm = String(dhakaDate.getMonth() + 1).padStart(2, "0");
  const yyyy = dhakaDate.getFullYear();
  const daysBn = [
    "রবিবার",
    "সোমবার",
    "মঙ্গলবার",
    "বুধবার",
    "বৃহস্পতিবার",
    "শুক্রবার",
    "শনিবার",
  ];
  return {
    dateStr: `${dd}/${mm}/${yyyy}`,
    isoDate: `${yyyy}-${mm}-${dd}`,
    weekdayIndex: dhakaDate.getDay(),
    weekdayBn: daysBn[dhakaDate.getDay()],
  };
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
  const englishSignals = /\b(which|what|who|when|where|how|doctor|doctors|available|today|appointment|book|address|location|phone|number|schedule|timing|emergency|thank|thanks|hello|hi)\b/i;
  const banglishSignals = /\b(ajke|kon|bosben|kothay|thikana|serial|kivabe|nibo|bacha|shishu|daktar|kakhon|kokhon|dhonnobad|valo)\b/i;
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
      keywords: ["শিশু", "বাচ্চা", "নবজাতক", "bacha", "baccha", "shishu", "child", "pediatric", "kids", "newborn"],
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
      keywords: ["বক্ষব্যাধি", "মেডিসিন", "ফুসফুস", "ডায়াবেটিস", "medicine", "chest", "lung", "diabetes"],
      filter: (d) =>
        d.departmentKey === "Medicine & Chest" || d.departmentKey === "Cardiology",
    },
    {
      label: "নিউরো-মেডিসিন ও নিউরোসার্জারি বিভাগ",
      keywords: ["নিউরো", "মাথা", "স্নায়ু", "মস্তিষ্ক", "মাইগ্রেন", "neuro", "brain", "headache"],
      filter: (d) => d.departmentKey === "Neuro-Medicine & Surgery",
    },
    {
      label: "ইউরোলজি বিভাগ",
      keywords: ["ইউরোলজি", "কিডনি", "মূত্র", "প্রোস্টেট", "urology", "kidney", "urine"],
      filter: (d) => d.departmentKey === "Urology",
    },
    {
      label: "চর্ম ও যৌনরোগ বিভাগ",
      keywords: ["চর্ম", "যৌন", "অ্যালার্জি", "চুল", "ত্বক", "skin", "derma", "hair", "allergy", "sexual"],
      filter: (d) => d.departmentKey === "Dermatology & Venereology",
    },
    {
      label: "নাক, কান ও গলা (ENT) বিভাগ",
      keywords: ["নাক", "কান", "গলা", "ইএনটি", "ent", "ear", "nose", "throat"],
      filter: (d) => d.departmentKey === "ENT",
    },
    {
      label: "অর্থোপেডিক্স (হাড় ও জয়েন্ট) বিভাগ",
      keywords: ["অর্থো", "হাড়", "জয়েন্ট", "হাঁটু", "কোমর", "ortho", "bone", "joint", "fracture"],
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

async function tryOptionalGeminiReply(
  userMessage: string,
  dailyText: string,
  customKnowledge: string,
  directory: KnowledgeDoctor[]
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const dirSummary = directory
      .map(
        (d) =>
          `${d.id}. ${d.name} | ${d.specialty} | ${d.qualifications.join(", ")} | ${d.workplace} | ${d.recurringDays}, ${d.recurringTime} | Serial: ${d.serial}`
      )
      .join("\n");

    const prompt = `${MASTER_SYSTEM_PROMPT}

CURRENT DAILY LIST:
${dailyText || "No confirmed daily list uploaded for today yet."}

EXTRA HOSPITAL KNOWLEDGE:
${customKnowledge || "None"}

PERMANENT DOCTOR DIRECTORY:
${dirSummary}

PATIENT MESSAGE:
${userMessage}

Reply concisely, politely, and accurately following all rules above.`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
        }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch {
    return null;
  }
}

export async function processPatientMessage(
  rawMessage: string,
  incomingContext?: ChatContext
): Promise<ChatResponse> {
  const message = rawMessage.trim();
  const lower = message.toLowerCase();
  const ctx: ChatContext = { ...(incomingContext || {}) };
  const isEn = isEnglishQuery(message);

  await connectDB().catch(() => {});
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
      if (ctx.last_booking_fingerprint === fingerprint && ctx.booking_status === "CONFIRMED") {
        return {
          reply:
            "আপনার এই বুকিংটি ইতিমধ্যেই নিশ্চিত করা হয়েছে। নতুন কোনো পরিবর্তনের জন্য 01895-613801 নম্বরে যোগাযোগ করুন।",
          quickReplies: GREETING_QUICK_REPLIES,
          context: ctx,
        };
      }

      try {
        await connectDB();
        const randomDigits = Math.floor(1000 + Math.random() * 9000);
        const bookingCode = `TOH-${new Date().getFullYear()}-${randomDigits}`;

        const activeDoc = directory.find((d) => d.name === doctorName);
        const sms = await sendAppointmentBookingSms({
          bookingCode,
          patientName,
          patientPhone,
          doctorName,
          department,
          appointmentDate,
          timeSlot,
          doctorPhone: activeDoc?.serial || HOSPITAL_KNOWLEDGE.serial,
        });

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
          smsStatus: sms.status,
          smsMessage: sms.message,
          smsDetail: sms.detail,
          smsSentAt: sms.sentAt ? new Date(sms.sentAt) : undefined,
        });

        ctx.booking_step = "confirmed";
        ctx.booking_status = "CONFIRMED";
        ctx.current_booking_intent = false;
        ctx.last_booking_fingerprint = fingerprint;

        return {
          reply: `আপনার সিরিয়াল সফলভাবে নিশ্চিত হয়েছে।\nরোগীর নাম: ${patientName}\nচিকিৎসক: ${doctorName}\nতারিখ: ${appointmentDate}\nসময়: ${timeSlot}\nসিরিয়াল নম্বর: ${bookingCode}\nঅনুগ্রহ করে নির্ধারিত সময়ের বিষয়ে হাসপাতালের নির্দেশনা অনুসরণ করুন।\n\nট্রাস্ট ওয়ান হসপিটাল (প্রা.)\nসিরিয়াল ও তথ্য: 01895-613801`,
          quickReplies: ["আজকের ডাক্তার তালিকা", "হাসপাতালের ঠিকানা"],
          context: ctx,
          booking: {
            bookingCode,
            doctorName,
            date: appointmentDate,
            time: timeSlot,
            smsStatus: sms.status,
          },
        };
      } catch {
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
  }

  if (ctx.booking_step === "collect_details") {
    const foundPhone = extractPhone(message);
    const foundAge = extractAge(message);
    const foundName = extractPatientName(message, foundPhone, foundAge);

    if (foundPhone) ctx.patient_phone = foundPhone;
    if (foundAge) ctx.patient_age = foundAge;
    if (foundName && !ctx.patient_name) ctx.patient_name = foundName;

    const missing: string[] = [];
    if (!ctx.patient_name) missing.push("রোগীর পূর্ণ নাম");
    if (!ctx.patient_age) missing.push("রোগীর বয়স");
    if (!ctx.patient_phone) missing.push("যোগাযোগের মোবাইল নম্বর (যেমন: 018XXXXXXXX)");

    if (missing.length > 0) {
      return {
        reply: `ধন্যবাদ। বুকিং সম্পন্ন করতে অনুগ্রহ করে নিচের বাকি তথ্যটুকু দিন:\n• ${missing.join("\n• ")}`,
        quickReplies: ["বুকিং বাতিল করুন"],
        context: ctx,
      };
    }

    ctx.booking_step = "confirm_summary";
    const chamberDate = ctx.selected_chamber_date || dhaka.isoDate;
    const chamberTime = ctx.selected_chamber_time || "চেম্বারের নির্ধারিত সময়";

    return {
      reply: `আপনার সিরিয়ালের তথ্য:\nরোগীর নাম: ${ctx.patient_name}\nবয়স: ${ctx.patient_age}\nফোন নম্বর: ${maskPhone(ctx.patient_phone || "")}\nচিকিৎসক: ${ctx.active_doctor_name}\nতারিখ: ${chamberDate}\nসময়: ${chamberTime}\n\nতথ্যগুলো সঠিক হলে নিচের অপশন নির্বাচন করুন।`,
      quickReplies: [
        "তথ্য সঠিক, সিরিয়াল চাই",
        "তথ্য সংশোধন করুন",
        "বুকিং বাতিল করুন",
      ],
      context: ctx,
    };
  }

  // 5. DEVELOPER INFO CHECK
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

  // 8. LOCATION / ADDRESS (PART 4.3)
  if (/(আপনারা কোথায়|কোথায়|ঠিকানা|লোকেশন|address|location|where are you|thikana|kothay|হাসপাতালের ঠিকানা)/i.test(message)) {
    return {
      reply: isEn
        ? `Welcome to ${HOSPITAL_KNOWLEDGE.nameEn}.\n📍 Address: ${HOSPITAL_KNOWLEDGE.addressEn}\n📞 Serial & Info: ${HOSPITAL_KNOWLEDGE.serial}`
        : `ট্রাস্ট ওয়ান হসপিটাল (প্রা.)-এ আপনাকে স্বাগতম।\n📍 ঠিকানা: ${HOSPITAL_KNOWLEDGE.addressBn}\n📞 সিরিয়াল ও তথ্য: ${HOSPITAL_KNOWLEDGE.serial}`,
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

  // 10. QUICK ACTION: "এই ডাক্তারের সিরিয়াল নিন" / "সিরিয়াল নিতে চাই" (PART 14 & 16)
  const wantsBooking =
    /(এই ডাক্তারের সিরিয়াল|সিরিয়াল নিতে চাই|সিরিয়াল দিতে চাচ্ছি|সিরিয়াল দেবো|বুক করতে চাই|অ্যাপয়েন্টমেন্ট নিতে চাই|book appointment|serial nibo|serial dite chai|want to book)/i.test(
      message
    );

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

  // Context-aware booking when patient already discussed a doctor! (Part 14.1)
  if (wantsBooking) {
    if (ctx.active_doctor_name) {
      const activeDoc = directory.find((d) => d.name === ctx.active_doctor_name);
      if (/এই ডাক্তারের সিরিয়াল/i.test(message)) {
        if (activeDoc?.scheduleUnconfirmed) {
          return {
            reply: `${activeDoc.name}-এর চেম্বারের দিন ও সময় এখনো নিশ্চিত নয়। অনুগ্রহ করে ${activeDoc.serial} নম্বরে যোগাযোগ করুন।`,
            quickReplies: ["অন্য ডাক্তার নির্বাচন করুন", "আজকের ডাক্তার তালিকা"],
            context: ctx,
          };
        }
        ctx.current_booking_intent = true;
        ctx.booking_step = "collect_details";
        ctx.selected_chamber_date = dhaka.isoDate;
        ctx.selected_chamber_time = activeDoc?.recurringTime || "চেম্বারের নির্ধারিত সময়";
        return {
          reply: `জি, ${ctx.active_doctor_name}-এর সিরিয়ালের জন্য অনুগ্রহ করে নিচের তথ্যগুলো দিন:\n১. রোগীর পূর্ণ নাম\n২. রোগীর বয়স\n৩. যোগাযোগের মোবাইল নম্বর\n\nতথ্যগুলো দেওয়ার পর বুকিংয়ের তথ্য যাচাই করে পরবর্তী ধাপ জানানো হবে।`,
          quickReplies: ["বুকিং বাতিল করুন"],
          context: ctx,
        };
      }

      ctx.current_booking_intent = true;
      ctx.booking_step = "confirm_doctor";
      return {
        reply: `জি, অবশ্যই। আপনি কি ${ctx.active_doctor_name}-এর সিরিয়াল নিতে চান?`,
        quickReplies: [
          "জি, এই ডাক্তারের সিরিয়াল চাই।",
          "না, অন্য ডাক্তার দেখাতে চাই।",
        ],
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

  // 12. TODAY'S DOCTOR LIST / DAILY SCHEDULE (PART 5 & PART 7.1)
  const asksTodayList =
    /(আজ কোন|আজকের ডাক্তার|আজ কে কে|আজকে কোন|ajke kon|ajke ke|today.*doctor|available today|চেম্বারের সময় জানতে চাই|সকল ডাক্তার|সব ডাক্তার)/i.test(
      message
    );

  if (asksTodayList) {
    // Priority 1: Admin's Daily Doctor List (Part 5)
    if (dailyListText) {
      const headerDate = dailyListDate || dhaka.dateStr;
      const headerDay = dailyListDay || dhaka.weekdayBn;
      return {
        reply: `জি, অবশ্যই। 😊\n${headerDate} (${headerDay}) ট্রাস্ট ওয়ান হসপিটালের সর্বশেষ দৈনিক তালিকা:\n\n${dailyListText}\n\nসিরিয়ালের জন্য: ${HOSPITAL_KNOWLEDGE.serial}\nআপনি চাইলে নির্দিষ্ট কোনো চিকিৎসকের নাম লিখে বিস্তারিত জানতে বা সিরিয়াল নিতে পারেন।`,
        quickReplies: ["ডাক্তারের সিরিয়াল নিতে চাই", "হাসপাতালের ঠিকানা"],
        context: ctx,
      };
    }

    // Fallback: Today's recurring schedule from permanent directory (transparently noting attendance confirmation!)
    const todaysRecurring = directory.filter((d) =>
      isDoctorAvailableOnWeekday(d, dhaka.weekdayIndex)
    );
    const listText = todaysRecurring
      .slice(0, 12)
      .map(
        (d, idx) =>
          `${idx + 1}. ${d.name} — ${d.specialty}\n🕒 সাধারণ সময়: ${d.recurringTime}`
      )
      .join("\n\n");

    return {
      reply: `আজ ${dhaka.dateStr} (${dhaka.weekdayBn}) তারিখের আলাদা দৈনিক উপস্থিতি তালিকা এখনো আপলোড হয়নি। তবে আমাদের নিয়মিত সময়সূচি অনুযায়ী ${dhaka.weekdayBn} যেসব বিশেষজ্ঞ চিকিৎসকের চেম্বার রয়েছে:\n\n${listText}\n\n(নির্দিষ্ট দিনের উপস্থিতি নিশ্চিত করতে ${HOSPITAL_KNOWLEDGE.serial} নম্বরে যোগাযোগ করার অনুরোধ রইলো।)\nকোনো নির্দিষ্ট চিকিৎসকের নাম লিখলে তাঁর বিস্তারিত ও সিরিয়াল নিতে পারবেন।`,
      quickReplies: ["ডাক্তারের সিরিয়াল নিতে চাই", "শিশু ডাক্তার", "গাইনি ডাক্তার", "মেডিসিন ও হৃদরোগ"],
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

  // 14. OPTIONAL GEMINI LLM FOR NUANCED QUERIES (IF GEMINI_API_KEY IS SET)
  const llmReply = await tryOptionalGeminiReply(
    message,
    dailyListText,
    customKnowledge,
    directory
  );
  if (llmReply) {
    return {
      reply: llmReply,
      quickReplies: GREETING_QUICK_REPLIES,
      context: ctx,
    };
  }

  // 15. SAFE FALLBACK / HUMAN HANDOVER (PART 4.5 & PART 9)
  return {
    reply:
      "আমি মূলত ট্রাস্ট ওয়ান হসপিটাল (প্রা.)-এর বিশেষজ্ঞ চিকিৎসক, চেম্বারের সময়সূচি, সিরিয়াল ও হাসপাতালের তথ্য নিয়ে সহায়তা করে থাকি। আপনাকে আরও সঠিক তথ্য দিতে বিষয়টি হাসপাতালের প্রতিনিধির মাধ্যমে নিশ্চিত করা প্রয়োজন হতে পারে।\n📞 যোগাযোগ: 01895-613801",
    quickReplies: GREETING_QUICK_REPLIES,
    context: ctx,
  };
}
