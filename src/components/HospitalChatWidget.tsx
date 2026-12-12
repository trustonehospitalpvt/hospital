"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  Bot,
  MessageCircle,
  PhoneCall,
  RotateCcw,
  Send,
  Stethoscope,
  X,
} from "lucide-react";
import type { ChatContext } from "@/lib/chatbot";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  quickReplies?: string[];
  bookingCode?: string;
}

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "আসসালামু আলাইকুম! ট্রাস্ট ওয়ান হসপিটাল (প্রা.)-এ আপনাকে স্বাগতম। 🏥\nআপনাকে কীভাবে সহযোগিতা করতে পারি? আজকের বিশেষজ্ঞ চিকিৎসকদের তালিকা, চেম্বারের সময়সূচি, চিকিৎসকের তথ্য অথবা সিরিয়াল সংক্রান্ত তথ্য জানতে চাইলে বলুন।",
  quickReplies: [
    "আজকের ডাক্তার তালিকা",
    "ডাক্তারের সিরিয়াল নিতে চাই",
    "চেম্বারের সময় জানতে চাই",
    "হাসপাতালের ঠিকানা",
  ],
};

export default function HospitalChatWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [context, setContext] = useState<ChatContext>({});
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending, open]);

  // Hide chat widget inside /admin
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          context,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to get response");
      }

      if (data.context) {
        setContext(data.context);
      }

      const botMsg: ChatMessage = {
        id: `b-${Date.now()}`,
        role: "assistant",
        text: data.reply,
        quickReplies: Array.isArray(data.quickReplies) ? data.quickReplies : [],
        bookingCode: data.booking?.bookingCode,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          text: "দুঃখিত, এই মুহূর্তে উত্তর দিতে সমস্যা হচ্ছে। জরুরি তথ্য বা সিরিয়ালের জন্য অনুগ্রহ করে 01895-613801 নম্বরে যোগাযোগ করুন।",
          quickReplies: ["আজকের ডাক্তার তালিকা", "হাসপাতালের ঠিকানা"],
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  function handleReset() {
    setMessages([INITIAL_MESSAGE]);
    setContext({});
    setInput("");
  }

  const lastMessage = messages[messages.length - 1];

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Chat Popup Panel */}
      {open && (
        <div className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[390px] h-[540px] max-h-[80vh] bg-white rounded-3xl shadow-2xl shadow-[#0A1D37]/25 border border-slate-200/80 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#0A1D37] to-[#1D6CF6] text-white px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0 relative">
                <Bot className="w-5 h-5 text-white" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#1D6CF6] absolute -bottom-0.5 -right-0.5" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm leading-tight truncate">
                  ট্রাস্ট ওয়ান AI সহায়তা
                </p>
                <p className="text-[11px] text-blue-100 truncate">
                  অটো-রিপ্লাই ও অনলাইন সিরিয়াল · 01895-613801
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                title="নতুন কথোপকথন"
                className="p-1.5 rounded-lg hover:bg-white/15 text-blue-100 hover:text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="বন্ধ করুন"
                className="p-1.5 rounded-lg hover:bg-white/15 text-blue-100 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Active Doctor Context Pill */}
          {context.active_doctor_name && (
            <div className="bg-blue-50 border-b border-blue-100 px-4 py-1.5 flex items-center justify-between text-[11px] text-[#1D6CF6] font-semibold shrink-0">
              <span className="inline-flex items-center gap-1.5 truncate">
                <Stethoscope className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{context.active_doctor_name}</span>
              </span>
              <a
                href="tel:01895613801"
                className="inline-flex items-center gap-1 text-slate-600 hover:text-[#1D6CF6] shrink-0 ml-2"
              >
                <PhoneCall className="w-3 h-3" />
                <span>01895-613801</span>
              </a>
            </div>
          )}

          {/* Messages Body */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#F7FAFF]"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isUser ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-line shadow-2xs ${
                      isUser
                        ? "bg-[#1D6CF6] text-white rounded-br-sm"
                        : "bg-white text-slate-800 border border-slate-200/70 rounded-bl-sm"
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.bookingCode && (
                    <span className="mt-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                      বুকিং কোড: {msg.bookingCode}
                    </span>
                  )}
                </div>
              );
            })}

            {sending && (
              <div className="flex items-start">
                <div className="bg-white border border-slate-200/70 rounded-2xl rounded-bl-sm px-4 py-2.5 text-xs text-slate-500 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1D6CF6] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1D6CF6] animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1D6CF6] animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            )}

            {/* Quick Reply Buttons */}
            {!sending &&
              lastMessage?.role === "assistant" &&
              lastMessage.quickReplies &&
              lastMessage.quickReplies.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {lastMessage.quickReplies.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      onClick={() => void sendMessage(qr)}
                      className="px-3 py-1.5 rounded-full bg-white hover:bg-[#1D6CF6] text-[#1D6CF6] hover:text-white border border-blue-200 text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
                    >
                      {qr}
                    </button>
                  ))}
                </div>
              )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="p-3 bg-white border-t border-slate-100 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="বাংলা, English বা Banglish-এ লিখুন..."
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1D6CF6]"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="বার্তা পাঠান"
              className="w-10 h-10 rounded-xl bg-[#1D6CF6] hover:bg-[#1557D6] disabled:opacity-50 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="group inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#1D6CF6] hover:bg-[#1557D6] text-white shadow-2xl shadow-blue-600/35 transition-all cursor-pointer"
        aria-label="AI সহায়তা চ্যাট খুলুন"
      >
        <span className="relative flex items-center justify-center">
          {open ? (
            <X className="w-5 h-5" />
          ) : (
            <>
              <MessageCircle className="w-5 h-5" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#1D6CF6] absolute -top-1 -right-1" />
            </>
          )}
        </span>
        <span className="text-sm font-bold hidden sm:inline">
          {open ? "চ্যাট বন্ধ করুন" : "AI সহায়তা ও সিরিয়াল"}
        </span>
      </button>
    </div>
  );
}
