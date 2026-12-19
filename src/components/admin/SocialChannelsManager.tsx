"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Link2Off,
  Loader2,
  MessageCircle,
  RefreshCw,
  Save,
  ShieldCheck,
  XCircle,
} from "lucide-react";

interface SocialStatusResponse {
  ok: boolean;
  origin: string;
  webhookVerifyConfigured: boolean;
  webhookVerifyHint: string;
  facebook: {
    oauthConfigured: boolean;
    connected: boolean;
    source: "oauth" | "env" | "none";
    pageId: string;
    pageName: string;
    tokenHint: string;
    webhookSubscribed: boolean;
    autoReplyEnabled: boolean;
    messagesReplied: number;
    activeSessions: number;
    lastWebhookAt: string | null;
    lastError: string;
    connectedAt: string | null;
    webhookUrl: string;
  };
  whatsapp: {
    connected: boolean;
    source: "dashboard" | "env" | "none";
    phoneNumberId: string;
    tokenHint: string;
    autoReplyEnabled: boolean;
    messagesReplied: number;
    activeSessions: number;
    lastWebhookAt: string | null;
    lastError: string;
    webhookUrl: string;
  };
}

export default function SocialChannelsManager({
  showToast,
}: {
  showToast: (msg: string) => void;
}) {
  const [status, setStatus] = useState<SocialStatusResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedKey, setCopiedKey] = useState("");
  const [savingFb, setSavingFb] = useState(false);
  const [savingWa, setSavingWa] = useState(false);

  const [fbPageId, setFbPageId] = useState("");
  const [fbPageName, setFbPageName] = useState("");
  const [fbToken, setFbToken] = useState("");

  const [waPhoneId, setWaPhoneId] = useState("");
  const [waToken, setWaToken] = useState("");
  const showToastRef = useRef(showToast);
  useEffect(() => {
    showToastRef.current = showToast;
  }, [showToast]);

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/social/status", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as SocialStatusResponse;
        setStatus(data);
        setFbPageId((prev) => prev || data.facebook.pageId || "");
        setFbPageName((prev) => prev || data.facebook.pageName || "");
        setWaPhoneId((prev) => prev || data.whatsapp.phoneNumberId || "");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams(window.location.search);
    const fbResult = params.get("fb");
    const msg = params.get("msg");
    if (fbResult === "connected") {
      showToastRef.current(`Facebook Page connected${msg ? `: ${msg}` : "!"}`);
    } else if (fbResult === "missing_env") {
      showToastRef.current(
        "Add FACEBOOK_APP_ID and FACEBOOK_APP_SECRET in .env.local first."
      );
    } else if (fbResult === "error") {
      showToastRef.current(`Facebook connect failed: ${msg || "Please try again."}`);
    }

    fetch("/api/social/status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: SocialStatusResponse | null) => {
        if (cancelled || !data) return;
        setStatus(data);
        setFbPageId(data.facebook.pageId || "");
        setFbPageName(data.facebook.pageName || "");
        setWaPhoneId(data.whatsapp.phoneNumberId || "");
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  function copyText(value: string, key: string) {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    showToast("Copied to clipboard!");
    setTimeout(() => setCopiedKey(""), 1600);
  }

  async function toggleAutoReply(
    platform: "facebook" | "whatsapp",
    next: boolean
  ) {
    const res = await fetch("/api/social/status", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ platform, autoReplyEnabled: next }),
    });
    if (res.ok) {
      showToast(
        `${platform === "facebook" ? "Facebook Messenger" : "WhatsApp"} auto-reply ${next ? "enabled" : "paused"}.`
      );
      await loadStatus();
    }
  }

  async function saveManualFacebook(e: React.FormEvent) {
    e.preventDefault();
    if (!fbToken.trim()) {
      showToast("Please paste a Facebook Page Access Token.");
      return;
    }
    setSavingFb(true);
    try {
      const res = await fetch("/api/social/status", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: "facebook",
          pageId: fbPageId,
          pageName: fbPageName,
          pageAccessToken: fbToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save token");
      setFbToken("");
      showToast(
        data.webhookSubscribed
          ? "Facebook Page connected & webhook subscribed!"
          : "Facebook Page token saved!"
      );
      await loadStatus();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSavingFb(false);
    }
  }

  async function saveManualWhatsApp(e: React.FormEvent) {
    e.preventDefault();
    if (!waPhoneId.trim() || !waToken.trim()) {
      showToast("Please enter both Phone Number ID and Access Token.");
      return;
    }
    setSavingWa(true);
    try {
      const res = await fetch("/api/social/status", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: "whatsapp",
          whatsappPhoneNumberId: waPhoneId,
          accessToken: waToken,
        }),
      });
      if (!res.ok) throw new Error("Failed to save WhatsApp credentials");
      setWaToken("");
      showToast("WhatsApp Cloud API credentials saved!");
      await loadStatus();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSavingWa(false);
    }
  }

  async function handleDisconnect(platform: "facebook" | "whatsapp") {
    const res = await fetch(`/api/social/status?platform=${platform}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast(
        `${platform === "facebook" ? "Facebook Page" : "WhatsApp"} disconnected.`
      );
      await loadStatus();
    }
  }

  const fb = status?.facebook;
  const wa = status?.whatsapp;

  return (
    <div className="space-y-6">
      {/* Header Summary Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-extrabold text-[#0A1D37] inline-flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-[#1D6CF6]" />
            <span>Facebook Messenger &amp; WhatsApp Auto-Reply (Gemini AI)</span>
          </h2>
          <p className="text-xs text-slate-500">
            পেজের Messenger অথবা WhatsApp নম্বরে যেকোনো মেসেজ এলেই ওয়েবসাইটের একই স্মার্ট Gemini AI সরাসরি ইনবক্সে রিপ্লাই ও সিরিয়াল বুকিং করবে।
          </p>
        </div>

        <button
          type="button"
          onClick={loadStatus}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-[#0A1D37] cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Status</span>
        </button>
      </div>

      {/* Main 2-Column Channel Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* FACEBOOK MESSENGER CARD */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-[#1D6CF6] text-[11px] font-bold mb-2">
                Facebook Messenger
              </span>
              <h3 className="text-lg font-bold text-[#0A1D37]">
                {fb?.connected
                  ? fb.pageName || "Connected Facebook Page"
                  : "Connect Your Facebook Page"}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {fb?.connected
                  ? `Page ID: ${fb.pageId || "N/A"} · Source: ${fb.source.toUpperCase()}`
                  : "এক ক্লিকে Facebook Page কানেক্ট করে Messenger Auto-Reply চালু করুন।"}
              </p>
            </div>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                fb?.connected
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {fb?.connected ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <XCircle className="w-3.5 h-3.5" />
              )}
              <span>{fb?.connected ? "Connected" : "Not Connected"}</span>
            </span>
          </div>

          {/* ONE-CLICK FACEBOOK OAUTH BUTTON */}
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/api/social/facebook/connect"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1877F2] hover:bg-[#1465CE] text-white text-sm font-bold shadow-md shadow-blue-600/20 transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              <span>
                {fb?.connected
                  ? "Reconnect Facebook Page (1-Click)"
                  : "Connect Facebook Page (1-Click)"}
              </span>
            </a>

            {fb?.connected && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    void toggleAutoReply("facebook", !fb.autoReplyEnabled)
                  }
                  className={`px-4 py-3 rounded-xl text-xs font-bold cursor-pointer ${
                    fb.autoReplyEnabled
                      ? "bg-amber-100 hover:bg-amber-200 text-amber-900"
                      : "bg-emerald-100 hover:bg-emerald-200 text-emerald-900"
                  }`}
                >
                  {fb.autoReplyEnabled ? "Pause Auto-Reply" : "Enable Auto-Reply"}
                </button>

                {fb.source === "oauth" && (
                  <button
                    type="button"
                    onClick={() => void handleDisconnect("facebook")}
                    className="p-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                    title="Disconnect Facebook Page"
                  >
                    <Link2Off className="w-4 h-4" />
                  </button>
                )}
              </>
            )}
          </div>

          {!fb?.oauthConfigured && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900">
              1-Click OAuth চালু করতে <code>.env.local</code>-এ{" "}
              <code>FACEBOOK_APP_ID</code> ও <code>FACEBOOK_APP_SECRET</code>{" "}
              যোগ করুন (অথবা নিচে সরাসরি Page Access Token পেস্ট করে সেভ করুন)।
            </div>
          )}

          {/* Stats Strip */}
          {fb && (
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3 text-center">
                <p className="text-lg font-extrabold text-[#0A1D37]">
                  {fb.messagesReplied}
                </p>
                <p className="text-[10px] font-semibold text-slate-500">
                  Auto-Replied
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3 text-center">
                <p className="text-lg font-extrabold text-[#1D6CF6]">
                  {fb.activeSessions}
                </p>
                <p className="text-[10px] font-semibold text-slate-500">
                  Chats Saved
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3 text-center">
                <p className="text-xs font-extrabold text-emerald-700 mt-1">
                  {fb.webhookSubscribed ? "Subscribed" : fb.connected ? "Token Set" : "—"}
                </p>
                <p className="text-[10px] font-semibold text-slate-500 mt-1">
                  Webhook
                </p>
              </div>
            </div>
          )}

          {fb?.lastError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
              Last Error: {fb.lastError}
            </div>
          )}

          {/* Webhook URL */}
          {fb && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3 space-y-1.5">
              <p className="text-[11px] font-bold text-slate-600">
                Facebook Messenger Callback Webhook URL
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-[11px] font-mono bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 truncate">
                  {fb.webhookUrl}
                </code>
                <button
                  type="button"
                  onClick={() => copyText(fb.webhookUrl, "fb-webhook")}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer"
                >
                  {copiedKey === "fb-webhook" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-600" />
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Manual Token Fallback Form */}
          <form
            onSubmit={saveManualFacebook}
            className="pt-3 border-t border-slate-100 space-y-2.5"
          >
            <p className="text-xs font-bold text-slate-700">
              Manual Connect (Page Access Token দিয়ে)
            </p>
            <div className="grid grid-cols-2 gap-2">
              <input
                value={fbPageId}
                onChange={(e) => setFbPageId(e.target.value)}
                placeholder="Page ID"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                value={fbPageName}
                onChange={(e) => setFbPageName(e.target.value)}
                placeholder="Page Name (optional)"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <input
              type="password"
              value={fbToken}
              onChange={(e) => setFbToken(e.target.value)}
              placeholder="Paste FACEBOOK_PAGE_ACCESS_TOKEN"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="submit"
              disabled={savingFb}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0A1D37] hover:bg-slate-800 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
            >
              {savingFb ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>Save Page Token &amp; Subscribe</span>
            </button>
          </form>
        </div>

        {/* WHATSAPP CLOUD API CARD */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold mb-2">
                WhatsApp Business Cloud API
              </span>
              <h3 className="text-lg font-bold text-[#0A1D37]">
                {wa?.connected
                  ? "WhatsApp Auto-Reply Active"
                  : "Connect WhatsApp Business"}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {wa?.connected
                  ? `Phone Number ID: ${wa.phoneNumberId} · Source: ${wa.source.toUpperCase()}`
                  : ".env.local বা নিচের ফর্মে WhatsApp Phone Number ID ও Token দিন।"}
              </p>
            </div>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                wa?.connected
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {wa?.connected ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <XCircle className="w-3.5 h-3.5" />
              )}
              <span>{wa?.connected ? "Connected" : "Not Connected"}</span>
            </span>
          </div>

          {wa?.connected && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  void toggleAutoReply("whatsapp", !wa.autoReplyEnabled)
                }
                className={`px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                  wa.autoReplyEnabled
                    ? "bg-amber-100 hover:bg-amber-200 text-amber-900"
                    : "bg-emerald-100 hover:bg-emerald-200 text-emerald-900"
                }`}
              >
                {wa.autoReplyEnabled ? "Pause Auto-Reply" : "Enable Auto-Reply"}
              </button>
              {wa.source === "dashboard" && (
                <button
                  type="button"
                  onClick={() => void handleDisconnect("whatsapp")}
                  className="inline-flex items-center gap-1 px-3 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold cursor-pointer"
                >
                  <Link2Off className="w-3.5 h-3.5" /> Disconnect
                </button>
              )}
            </div>
          )}

          {wa && (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3 text-center">
                <p className="text-lg font-extrabold text-[#0A1D37]">
                  {wa.messagesReplied}
                </p>
                <p className="text-[10px] font-semibold text-slate-500">
                  Auto-Replied
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 border border-slate-100 p-3 text-center">
                <p className="text-lg font-extrabold text-emerald-600">
                  {wa.activeSessions}
                </p>
                <p className="text-[10px] font-semibold text-slate-500">
                  Chats Saved
                </p>
              </div>
            </div>
          )}

          {wa?.lastError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
              Last Error: {wa.lastError}
            </div>
          )}

          {wa && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3 space-y-1.5">
              <p className="text-[11px] font-bold text-slate-600">
                WhatsApp Cloud Webhook URL
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-[11px] font-mono bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 truncate">
                  {wa.webhookUrl}
                </code>
                <button
                  type="button"
                  onClick={() => copyText(wa.webhookUrl, "wa-webhook")}
                  className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer"
                >
                  {copiedKey === "wa-webhook" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-600" />
                  )}
                </button>
              </div>
            </div>
          )}

          <form
            onSubmit={saveManualWhatsApp}
            className="pt-3 border-t border-slate-100 space-y-2.5"
          >
            <p className="text-xs font-bold text-slate-700">
              Manual Connect (WhatsApp Cloud API)
            </p>
            <input
              value={waPhoneId}
              onChange={(e) => setWaPhoneId(e.target.value)}
              placeholder="WHATSAPP_PHONE_NUMBER_ID"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <input
              type="password"
              value={waToken}
              onChange={(e) => setWaToken(e.target.value)}
              placeholder="Paste WHATSAPP_ACCESS_TOKEN"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="submit"
              disabled={savingWa}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
            >
              {savingWa ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>Save WhatsApp Credentials</span>
            </button>
          </form>
        </div>
      </div>

      {/* Setup Guide / ENV Checklist */}
      <div className="bg-[#0A1D37] text-white rounded-3xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-teal-300 font-bold text-sm">
          <ShieldCheck className="w-5 h-5" />
          <span>Meta Developer / .env.local Setup Guide</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-300">
          <pre className="bg-white/5 border border-white/10 rounded-2xl p-4 font-mono leading-relaxed overflow-x-auto">{`# Shared Meta Webhook Verify Token
META_WEBHOOK_VERIFY_TOKEN=trustone_verify_2026

# Facebook Messenger (1-Click OAuth + Direct Reply)
FACEBOOK_APP_ID=your_meta_app_id
FACEBOOK_APP_SECRET=your_meta_app_secret
FACEBOOK_PAGE_ID=optional_page_id
FACEBOOK_PAGE_ACCESS_TOKEN=optional_direct_token

# WhatsApp Business Cloud API
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_ACCESS_TOKEN=your_whatsapp_token`}</pre>
          <ul className="space-y-2 list-disc list-inside leading-relaxed">
            <li>
              Meta App Dashboard → <strong>Facebook Login → Settings</strong>-এ
              Valid OAuth Redirect URI যোগ করুন:{" "}
              <code className="text-blue-300">
                {status?.origin || "https://your-domain.com"}
                /api/social/facebook/callback
              </code>
            </li>
            <li>
              Webhook URL হিসেবে উপরের <strong>Facebook</strong> ও{" "}
              <strong>WhatsApp</strong> Callback URL বসান এবং{" "}
              <code>META_WEBHOOK_VERIFY_TOKEN</code> মিলিয়ে দিন।
            </li>
            <li>
              Verify Token স্ট্যাটাস:{" "}
              <strong className="text-emerald-300">
                {status?.webhookVerifyConfigured
                  ? `Configured (${status.webhookVerifyHint})`
                  : "Not set in .env.local yet"}
              </strong>
            </li>
            <li>
              <strong>Webhook Fields:</strong> Messenger-এ{" "}
              <code>messages, messaging_postbacks</code> এবং WhatsApp-এ{" "}
              <code>messages</code> সাবস্ক্রাইব করুন।
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
