import type { KnowledgeDoctor } from "@/lib/ai-knowledge";
import { HOSPITAL_KNOWLEDGE, MASTER_SYSTEM_PROMPT } from "@/lib/ai-knowledge";
import {
  addDaysIso,
  formatIsoToDisplayBn,
  formatIsoToDisplayEn,
  getWeekdayForIso,
} from "@/lib/date-utils";

export interface ChatHistoryTurn {
  role: "user" | "assistant";
  text: string;
}

export interface GeminiSmartInput {
  userMessage: string;
  history: ChatHistoryTurn[];
  todayIso: string;
  requestedIso: string;
  requestedDailyListText: string;
  savedDatesSummary: string;
  activeNoticesText: string;
  servicesText: string;
  customKnowledge: string;
  directory: KnowledgeDoctor[];
  activeDoctorName?: string;
}

export interface GeminiSmartOutput {
  reply: string;
  quickReplies: string[];
  model: string;
}

export function getGeminiApiKey(): string {
  const raw =
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GOOGLE_API_KEY?.trim() ||
    "";
  return raw.replace(/^['"]|['"]$/g, "").trim();
}

export function isGeminiConfigured(): boolean {
  return Boolean(getGeminiApiKey());
}

function getCandidateModels(): string[] {
  const configured = process.env.GEMINI_MODEL?.trim().replace(/^['"]|['"]$/g, "");
  const defaults = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-flash-lite-latest",
  ];
  if (!configured) return defaults;
  return [configured, ...defaults.filter((m) => m !== configured)];
}

function buildSystemInstruction(input: GeminiSmartInput): string {
  const todayWd = getWeekdayForIso(input.todayIso);
  const reqWd = getWeekdayForIso(input.requestedIso);
  const isTodayFriday = todayWd.index === 5;
  const isReqFriday = reqWd.index === 5;

  const calendarTable = Array.from({ length: 7 }, (_, i) => {
    const iso = addDaysIso(input.todayIso, i);
    const wd = getWeekdayForIso(iso);
    const tag = i === 0 ? " [TODAY]" : i === 1 ? " [TOMORROW]" : "";
    return `  • ${iso} (${formatIsoToDisplayEn(iso)} / ${formatIsoToDisplayBn(iso)}) = ${wd.bn} (${wd.en})${tag}`;
  }).join("\n");

  const dirSummary = input.directory
    .map(
      (d) =>
        `${d.id}. ${d.name} | বিভাগ: ${d.departmentBn} | বিশেষজ্ঞতা: ${d.specialty} | ডিগ্রি: ${d.qualifications.join(", ")} | কর্মস্থল: ${d.workplace} | নিয়মিত সূচি: ${d.recurringDays}, ${d.recurringTime} | সিরিয়াল: ${d.serial}${d.scheduleNote ? ` | নোট: ${d.scheduleNote}` : ""}`
    )
    .join("\n");

  return `${MASTER_SYSTEM_PROMPT}

ADDITIONAL SMART CONVERSATION RULES:
- Reply naturally, warmly, and thoughtfully IN YOUR OWN WORDS — never sound robotic or copy rigid templates.
- Do NOT use raw markdown asterisks like **bold** or *italic* in your reply text; use clean plain text with emojis and line breaks.
- Never mix unrelated scripts (like Cyrillic/Russian, Arabic, Hindi, or Chinese) into Bangla or English replies. Use only clean Bangla and/or English words.
- Automatically match the patient's language:
  • If the user writes in Bangla, reply in clear, natural, polite Bangla.
  • If the user writes in English, reply in clear, natural, polite English.
  • If the user writes in Banglish (Bangla in English letters), reply in polite Bangla (or friendly Banglish if easier to read).
- Keep answers concise and easy to read inside a chat bubble.
- Use ONLY the factual data below. Never invent doctors, chamber times, fees, test prices, or dates.
- CRITICAL CALENDAR & WEEKDAY LOCK (NEVER CALCULATE WEEKDAYS YOURSELF!):
  Use ONLY this verified Asia/Dhaka calendar table:
${calendarTable}
  • TODAY is EXACTLY ${input.todayIso} = ${todayWd.bn} (${todayWd.en}).
  • Is TODAY Friday? ${isTodayFriday ? "YES, today is Friday." : `NO! Today is ${todayWd.bn} (${todayWd.en}), NOT Friday! Doctors with schedule "শুক্রবার ব্যতীত প্রতিদিন" ARE OPEN TODAY!`}
  • Selected Calendar Date in Chat: ${input.requestedIso} = ${reqWd.bn} (${reqWd.en}). Is it Friday? ${isReqFriday ? "YES" : `NO — it is ${reqWd.bn} (${reqWd.en})`}.
  • NEVER confuse today's list with another date's list!
  • If the user asks about doctors on a date that does NOT have a saved daily list, clearly state no confirmed daily list is uploaded for that exact date, share the matching regular-schedule specialists, and mention which dates DO have saved daily lists (if any).
- LOCATION / GOOGLE MAPS:
  Whenever the user asks for location, address, directions, map, "কোথায়", "ঠিকানা", "kothay", "thikana", or "location", ALWAYS include the exact Google Maps link below so they can tap it directly:
  ${HOSPITAL_KNOWLEDGE.googleMapsUrl}
  Plus Code: ${HOSPITAL_KNOWLEDGE.plusCode}
- INSTANT SMS BOOKING:
  Patients can book an appointment directly in this chat, and an instant confirmation SMS is sent to their mobile number. If a patient wants a serial, invite them to click "ডাক্তারের সিরিয়াল নিতে চাই" / "I want to book a doctor" or share their Name, Age, and Mobile Number.
- If the user describes symptoms (e.g., pain, fever, cough, rash, earache, chest discomfort), do NOT diagnose or prescribe medicines — instead politely recommend the matching specialist doctor(s) from the directory and offer to book a serial.
- Return valid JSON ONLY with this exact shape:
  {"reply": "your natural helpful message here", "quickReplies": ["2 to 4 short contextual follow-up buttons"]}

HOSPITAL OVERVIEW:
- Name: ${HOSPITAL_KNOWLEDGE.nameBn} (${HOSPITAL_KNOWLEDGE.nameEn})
- Address: ${HOSPITAL_KNOWLEDGE.addressBn} / ${HOSPITAL_KNOWLEDGE.addressEn}
- Google Maps: ${HOSPITAL_KNOWLEDGE.googleMapsUrl}
- Plus Code: ${HOSPITAL_KNOWLEDGE.plusCode}
- Hotline / Serial: ${HOSPITAL_KNOWLEDGE.serial}
- Website: ${HOSPITAL_KNOWLEDGE.website}
${input.activeDoctorName ? `- Currently discussed doctor in chat context: ${input.activeDoctorName}` : ""}

SAVED DAILY DOCTOR LIST FOR SELECTED DATE (${input.requestedIso} / ${reqWd.bn}):
${input.requestedDailyListText || "No confirmed daily doctor list has been published for this exact date yet."}

OTHER SAVED UPCOMING DAILY LIST DATES:
${input.savedDatesSummary || "None."}

ACTIVE HOSPITAL NOTICES:
${input.activeNoticesText || "None."}

HOSPITAL SERVICES:
${input.servicesText || "Multi-specialty OPD chambers, 24/7 Emergency, Modern Diagnostics & Online Appointment with SMS."}

ADMIN EXTRA KNOWLEDGE:
${input.customKnowledge || "None."}

FULL SPECIALIST DOCTOR DIRECTORY:
${dirSummary}`;
}

function parseGeminiJson(rawText: string): { reply: string; quickReplies: string[] } {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned) as {
      reply?: unknown;
      quickReplies?: unknown;
    };
    const reply = typeof parsed.reply === "string" ? parsed.reply.trim() : "";
    const quickReplies = Array.isArray(parsed.quickReplies)
      ? parsed.quickReplies
          .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
          .slice(0, 4)
      : [];
    if (reply) {
      return { reply, quickReplies };
    }
  } catch {
    // Plain text fallback if Gemini returned markdown text instead of JSON
  }

  return {
    reply: cleaned,
    quickReplies: [],
  };
}

export async function generateGeminiSmartReply(
  input: GeminiSmartInput
): Promise<GeminiSmartOutput | null> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) return null;

  const systemInstruction = buildSystemInstruction(input);
  const recentHistory = input.history.slice(-8).filter((h) => h.text?.trim());

  const contents: { role: "user" | "model"; parts: { text: string }[] }[] = [
    ...recentHistory.map((turn) => ({
      role: (turn.role === "assistant" ? "model" : "user") as "user" | "model",
      parts: [{ text: turn.text.trim() }],
    })),
    {
      role: "user",
      parts: [{ text: input.userMessage }],
    },
  ];

  const models = getCandidateModels();

  for (const model of models) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model
        )}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: systemInstruction }],
            },
            contents,
            generationConfig: {
              temperature: 0.55,
              maxOutputTokens: 1500,
              responseMimeType: "application/json",
            },
          }),
        }
      );

      clearTimeout(timeout);

      if (res.status === 404 || res.status === 503 || res.status === 429) {
        // Model unavailable, deprecated, or overloaded; try next candidate
        continue;
      }

      if (!res.ok) {
        console.warn(`Gemini API (${model}) returned status ${res.status}`);
        continue;
      }

      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
      };

      const rawText =
        data.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || "")
          .join("")
          .trim() || "";

      if (!rawText) continue;

      const parsed = parseGeminiJson(rawText);
      if (!parsed.reply) continue;

      return {
        reply: parsed.reply,
        quickReplies: parsed.quickReplies,
        model,
      };
    } catch (err) {
      console.warn(`Gemini API (${model}) failed:`, err);
    }
  }

  return null;
}
