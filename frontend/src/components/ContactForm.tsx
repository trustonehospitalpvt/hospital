import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { apiFetch } from "@/lib/api";

export default function ContactForm() {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.error ||
            t("বার্তা পাঠানো সম্ভব হয়নি।", "Failed to send message.")
        );
      }
      setSent(true);
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t("ফর্ম জমা দেওয়া যায়নি।", "Unable to submit form.")
      );
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-teal-100 shadow-lg text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-[#0A1D37]">
          {t("বার্তা সফলভাবে পাঠানো হয়েছে", "Message Delivered")}
        </h3>
        <p className="text-sm text-slate-600">
          {t(
            "ট্রাস্ট ওয়ান হাসপাতালের সাথে যোগাযোগ করার জন্য ধন্যবাদ। আমাদের রোগী সহায়তা টিম শীঘ্রই উত্তর দেবে।",
            "Thank you for contacting Trust One Hospital. Our patient relations team will reply shortly."
          )}
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="px-5 py-2.5 rounded-xl bg-[#0A1D37] text-white text-sm font-semibold cursor-pointer"
        >
          {t("আরেকটি বার্তা পাঠান", "Send Another Inquiry")}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-lg space-y-4"
    >
      <h3 className="text-xl font-bold text-[#0A1D37]">
        {t("আমাদের বার্তা পাঠান", "Send Us a Message")}
      </h3>
      {error && (
        <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm border border-red-200">
          {error}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t("পূর্ণ নাম *", "Full Name *")}
          </label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t("আপনার নাম", "Your name")}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t("ইমেইল *", "Email *")}
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t("ফোন নম্বর", "Phone")}
          </label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+880 18XX-XXXXXX"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {t("বিষয় *", "Subject *")}
          </label>
          <input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={t(
              "বিলিং, ল্যাব রিপোর্ট, সাধারণ...",
              "Billing, Lab Report, General..."
            )}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1">
          {t("বার্তা *", "Message *")}
        </label>
        <textarea
          required
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t(
            "আজ আমরা আপনাকে কীভাবে সাহায্য করতে পারি?",
            "How can we assist you today?"
          )}
          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Send className="w-4 h-4" />
        )}
        <span>
          {loading
            ? t("পাঠানো হচ্ছে...", "Sending...")
            : t("বার্তা পাঠান", "Send Message")}
        </span>
      </button>
    </form>
  );
}
