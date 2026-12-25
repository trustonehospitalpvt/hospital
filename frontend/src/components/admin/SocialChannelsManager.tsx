import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Link2Off,
  Loader2,
  MessageCircle,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { apiFetch, apiUrl } from "@/lib/api";

interface FacebookPageStatus {
  pageId: string;
  pageName: string;
  connected: boolean;
  source: "oauth" | "env";
  tokenHint: string;
  webhookSubscribed: boolean;
  autoReplyEnabled: boolean;
  messagesReplied: number;
  activeSessions: number;
  lastWebhookAt: string | null;
  lastError: string;
  connectedAt: string | null;
}

interface SocialStatusResponse {
  ok: boolean;
  origin: string;
  webhookVerifyConfigured: boolean;
  webhookVerifyHint: string;
  facebookPages: FacebookPageStatus[];
  facebook: {
    oauthConfigured: boolean;
    connected: boolean;
    messagesReplied: number;
    activeSessions: number;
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

  // Empty by default so adding another Facebook Page is instant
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
      const res = await apiFetch("/api/social/status", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as SocialStatusResponse;
        setStatus(data);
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
      showToastRef.current(
        `Facebook connect failed: ${msg || "Please try again."}`
      );
    }

    apiFetch("/api/social/status", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: SocialStatusResponse | null) => {
        if (cancelled || !data) return;
        setStatus(data);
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

  async function toggleFacebookPage(page: FacebookPageStatus, next: boolean) {
    const res = await apiFetch("/api/social/status", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        platform: "facebook",
        pageId: page.pageId,
        pageName: page.pageName,
        autoReplyEnabled: next,
      }),
    });
    if (res.ok) {
      showToast(
        `${page.pageName}: Auto-Reply ${next ? "ON" : "PAUSED"}!`
      );
      await loadStatus();
    }
  }

  async function toggleWhatsApp(next: boolean) {
    const res = await apiFetch("/api/social/status", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ platform: "whatsapp", autoReplyEnabled: next }),
    });
    if (res.ok) {
      showToast(`WhatsApp auto-reply ${next ? "ON" : "PAUSED"}.`);
      await loadStatus();
    }
  }

  async function saveManualFacebook(e: React.FormEvent) {
    e.preventDefault();
    if (!fbPageId.trim() || !fbToken.trim()) {
      showToast("Please enter both Page ID and Page Access Token.");
      return;
    }
    setSavingFb(true);
    try {
      const res = await apiFetch("/api/social/status", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platform: "facebook",
          pageId: fbPageId.trim(),
          pageName: fbPageName.trim(),
          pageAccessToken: fbToken.trim(),
          autoReplyEnabled: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save page");
      setFbPageId("");
      setFbPageName("");
      setFbToken("");
      showToast(
        data.webhookSubscribed
          ? "Facebook Page added & webhook subscribed!"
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
      const res = await apiFetch("/api/social/status", {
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

  async function handleDisconnectFacebookPage(page: FacebookPageStatus) {
    const res = await apiFetch(
      `/api/social/status?platform=facebook&pageId=${encodeURIComponent(page.pageId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      showToast(`${page.pageName} disconnected.`);
      await loadStatus();
    }
  }

  async function handleDisconnectWhatsApp() {
    const res = await apiFetch("/api/social/status?platform=whatsapp", {
      method: "DELETE",
    });
    if (res.ok) {
      showToast("WhatsApp disconnected.");
      await loadStatus();
    }
  }

  const fb = status?.facebook;
  const fbPages = status?.facebookPages || [];
  const wa = status?.whatsapp;

  return (
    <div className="space-y-6">
      {/* Header Summary Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-lg font-extrabold text-[#0A1D37] inline-flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-[#1D6CF6]" />
            <span>Facebook Pages &amp; WhatsApp Auto-Reply (Gemini AI)</span>
          </h2>
          <p className="text-xs text-slate-500">
            একাধিক Facebook Page যুক্ত করুন এবং প্রতিটি পেজের জন্য আলাদাভাবে Auto-Reply <strong>ON / OFF</strong> সেট করুন।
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
        {/* FACEBOOK MULTI-PAGE CARD */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-[#1D6CF6] text-[11px] font-bold mb-2">
                Facebook Messenger ({fbPages.length} Pages)
              </span>
              <h3 className="text-lg font-bold text-[#0A1D37]">
                Manage Connected Pages
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                যেই পেজটির Auto-Reply ON থাকবে, শুধুমাত্র সেই পেজেই AI অটো-রিপ্লাই যাবে।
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
              <span>
                {fb?.connected
                  ? `${fbPages.filter((p) => p.autoReplyEnabled).length} Active`
                  : "Not Connected"}
              </span>
            </span>
          </div>

          {/* ONE-CLICK ADD / RECONNECT MULTIPLE PAGES */}
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={apiUrl("/social/facebook/connect")}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#1877F2] hover:bg-[#1465CE] text-white text-sm font-bold shadow-md shadow-blue-600/20 transition-all"
            >
              <ExternalLink className="w-4 h-4" />
              <span>
                {fbPages.length > 0
                  ? "+ Add / Sync Facebook Pages (1-Click)"
                  : "Connect Facebook Page (1-Click)"}
              </span>
            </a>
          </div>

          {!fb?.oauthConfigured && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-amber-900">
              1-Click OAuth চালু করতে <code>server/.env</code>-এ{" "}
              <code>FACEBOOK_APP_ID</code> ও <code>FACEBOOK_APP_SECRET</code>{" "}
              যোগ করুন (অথবা নিচে ম্যানুয়ালি পেজ যুক্ত করুন)।
            </div>
          )}

          {/* PER-PAGE LIST WITH INDIVIDUAL AUTO-REPLY TOGGLE */}
          {fbPages.length > 0 && (
            <div className="space-y-3">
              {fbPages.map((page) => (
                <div
                  key={page.pageId}
                  className={`rounded-2xl border p-4 space-y-3 transition-all ${
                    page.autoReplyEnabled
                      ? "bg-blue-50/40 border-blue-200"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="text-sm font-extrabold text-[#0A1D37] truncate">
                          {page.pageName}
                        </p>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            page.autoReplyEnabled
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {page.autoReplyEnabled ? "Auto-Reply ON" : "PAUSED"}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 font-mono">
                        ID: {page.pageId} · {page.source.toUpperCase()} ·{" "}
                        {page.webhookSubscribed ? "Subscribed ✓" : "Token Set"}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          void toggleFacebookPage(page, !page.autoReplyEnabled)
                        }
                        className={`px-3 py-1.5 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
                          page.autoReplyEnabled
                            ? "bg-amber-100 hover:bg-amber-200 text-amber-900"
                            : "bg-emerald-600 hover:bg-emerald-700 text-white"
                        }`}
                      >
                        {page.autoReplyEnabled ? "Turn OFF" : "Turn ON"}
                      </button>

                      {page.source === "oauth" && (
                        <button
                          type="button"
                          onClick={() => void handleDisconnectFacebookPage(page)}
                          className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                          title="Remove this page"
                        >
                          <Link2Off className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-slate-600">
                    <span>
                      Auto-Replied:{" "}
                      <strong className="text-[#0A1D37]">
                        {page.messagesReplied}
                      </strong>
                    </span>
                    <span>
                      Active Chats:{" "}
                      <strong className="text-[#1D6CF6]">
                        {page.activeSessions}
                      </strong>
                    </span>
                  </div>

                  {page.lastError && (
                    <p className="text-[11px] text-rose-600 bg-rose-50 rounded-lg px-2.5 py-1.5 border border-rose-200">
                      Error: {page.lastError}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Webhook URL */}
          {fb && (
            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3 space-y-1.5">
              <p className="text-[11px] font-bold text-slate-600">
                Shared Facebook Messenger Webhook URL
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

          {/* Manual Add Another Facebook Page Form */}
          <form
            onSubmit={saveManualFacebook}
            className="pt-3 border-t border-slate-100 space-y-2.5"
          >
            <p className="text-xs font-bold text-slate-700 inline-flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-[#1D6CF6]" />
              <span>Add Another Facebook Page Manually</span>
            </p>
            <div className="grid grid-cols-2 gap-2">
              <input
                value={fbPageId}
                onChange={(e) => setFbPageId(e.target.value)}
                placeholder="Page ID *"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <input
                value={fbPageName}
                onChange={(e) => setFbPageName(e.target.value)}
                placeholder="Page Name"
                className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
            </div>
            <input
              type="password"
              value={fbToken}
              onChange={(e) => setFbToken(e.target.value)}
              placeholder="Paste Page Access Token *"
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
              <span>Add Page &amp; Subscribe</span>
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
                onClick={() => void toggleWhatsApp(!wa.autoReplyEnabled)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer ${
                  wa.autoReplyEnabled
                    ? "bg-amber-100 hover:bg-amber-200 text-amber-900"
                    : "bg-emerald-100 hover:bg-emerald-200 text-emerald-900"
                }`}
              >
                {wa.autoReplyEnabled ? "Turn OFF Auto-Reply" : "Turn ON Auto-Reply"}
              </button>
              {wa.source === "dashboard" && (
                <button
                  type="button"
                  onClick={() => void handleDisconnectWhatsApp()}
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
          <span>Meta Developer / Multi-Page Guide</span>
        </div>
        <ul className="space-y-1.5 text-xs text-slate-300 list-disc list-inside leading-relaxed">
          <li>
            <strong>+ Add / Sync Facebook Pages (1-Click)</strong> ক্লিক করে
            ফেসবুক পপআপে যেসব পেজ টিক (✓) দেবেন, সেগুলো সবগুলোই আলাদাভাবে নিচে যুক্ত হবে।
          </li>
          <li>
            প্রতিটি পেজের পাশে <strong>Turn ON / Turn OFF</strong> বাটন আছে — আপনি নিজে ঠিক করতে পারবেন ঠিক কোন পেজে অটো-রিপ্লাই যাবে।
          </li>
          <li>
            Valid OAuth Redirect URI:{" "}
            <code className="text-blue-300">
              {status?.origin || "https://hospital-tan-seven.vercel.app"}
              /api/v1/social/facebook/callback
            </code>
          </li>
          <li>
            Verify Token স্ট্যাটাস:{" "}
            <strong className="text-emerald-300">
              {status?.webhookVerifyConfigured
                ? `Configured (${status.webhookVerifyHint})`
                : "Not set yet"}
            </strong>
          </li>
        </ul>
      </div>
    </div>
  );
}
