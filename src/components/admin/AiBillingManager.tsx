"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Loader2,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  Save,
  ShieldAlert,
  Trash2,
  Wallet,
  X,
} from "lucide-react";

const MIN_RECHARGE_USD = 10;

interface AiSubscriptionDTO {
  key: string;
  currency: "USD";
  enabled: boolean;
  status: "active" | "suspended";
  billingMode: "balance" | "monthly" | "both";
  planName: string;
  balanceUsd: number;
  costPerReplyUsd: number;
  monthlyFeeUsd: number;
  vatRate: number;
  expiresAt: string | null;
  lowBalanceThresholdUsd: number;
  totalRepliesBilled: number;
  totalSpentUsd: number;
  clientName: string;
  clientAddress: string;
  clientPhone: string;
  clientEmail: string;
  vendorName: string;
  vendorBin: string;
  paymentInstructions: string;
  lowBalanceMessageBn: string;
  lowBalanceMessageEn: string;
}

interface AiAccessDTO {
  allowed: boolean;
  reason?: "unpaid_invoice" | "low_balance" | "expired" | "suspended";
  currency: "USD";
  billingMode: "balance" | "monthly" | "both";
  balanceUsd: number;
  costPerReplyUsd: number;
  vatRate: number;
  minRechargeUsd: number;
  expiresAt: string | null;
  lowBalance: boolean;
  unpaidInvoice?: {
    invoiceNumber: string;
    totalUsd: number;
    status: string;
  } | null;
  messageBn: string;
  messageEn: string;
}

interface AiInvoiceDTO {
  _id: string;
  invoiceNumber: string;
  currency: "USD";
  type: "recharge" | "monthly_plan";
  planName: string;
  description: string;
  creditAmountUsd: number;
  validityDays: number;
  subtotalUsd: number;
  vatRate: number;
  vatAmountUsd: number;
  totalUsd: number;
  status: "unpaid" | "pending_verification" | "paid" | "cancelled";
  paymentMethod: "" | "card" | "merchant";
  transactionId: string;
  paidAt: string | null;
  issuedAt: string;
  dueDate: string;
  clientName: string;
  clientAddress: string;
  clientPhone: string;
  clientEmail: string;
  vendorName: string;
  vendorBin: string;
  notes: string;
  createdAt: string;
}

interface PresetPlan {
  id: string;
  name: string;
  type: "recharge" | "monthly_plan";
  description: string;
  subtotalUsd: number;
  creditAmountUsd: number;
  validityDays: number;
  badge?: string;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function fmtUsd(n: number): string {
  return `$${round2(n || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function fmtRateUsd(n: number): string {
  const val = Number(n) || 0;
  return `$${val.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  })}`;
}

function fmtDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getExpiryMeta(iso?: string | null): {
  label: string;
  tone: "emerald" | "amber" | "rose";
} {
  if (!iso) return { label: "Not Activated (Pay Monthly)", tone: "rose" };
  const exp = new Date(iso);
  if (Number.isNaN(exp.getTime())) {
    return { label: "Not Activated", tone: "rose" };
  }
  const diffDays = Math.ceil((exp.getTime() - Date.now()) / (24 * 60 * 60 * 1000));
  if (diffDays < 0) return { label: "Expired — Pay to Renew", tone: "rose" };
  if (diffDays === 0) return { label: "Expires Today", tone: "amber" };
  if (diffDays <= 7) return { label: `Expires in ${diffDays}d`, tone: "amber" };
  return { label: `${diffDays} days remaining`, tone: "emerald" };
}

function statusBadge(status: AiInvoiceDTO["status"]) {
  switch (status) {
    case "paid":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3" />
          Paid
        </span>
      );
    case "pending_verification":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
          <Clock className="w-3 h-3" />
          Pending Review
        </span>
      );
    case "cancelled":
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-500 border border-slate-200">
          <Ban className="w-3 h-3" />
          Cancelled
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700 border border-rose-200">
          <AlertTriangle className="w-3 h-3" />
          Unpaid
        </span>
      );
  }
}

export default function AiBillingManager({
  showToast,
}: {
  showToast: (msg: string) => void;
}) {
  const [sub, setSub] = useState<AiSubscriptionDTO | null>(null);
  const [access, setAccess] = useState<AiAccessDTO | null>(null);
  const [invoices, setInvoices] = useState<AiInvoiceDTO[]>([]);
  const [presets, setPresets] = useState<PresetPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [creatingInvoice, setCreatingInvoice] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Custom invoice form (USD, minimum $10)
  const [customType, setCustomType] = useState<"recharge" | "monthly_plan">("recharge");
  const [customAmount, setCustomAmount] = useState(String(MIN_RECHARGE_USD));
  const [customValidityDays, setCustomValidityDays] = useState("30");
  const [customPlanName, setCustomPlanName] = useState("");
  const [customNotes, setCustomNotes] = useState("");

  // Invoice print modal & payment modal
  const [viewInvoice, setViewInvoice] = useState<AiInvoiceDTO | null>(null);
  const [payInvoice, setPayInvoice] = useState<AiInvoiceDTO | null>(null);
  const [payMethod, setPayMethod] = useState<"card" | "merchant">("card");
  const [payTrxId, setPayTrxId] = useState("");
  const [payNotes, setPayNotes] = useState("");

  // Settings form state
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [form, setForm] = useState<AiSubscriptionDTO | null>(null);

  const loadBilling = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/ai-billing", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setSub(data.subscription);
        setForm(data.subscription);
        setAccess(data.access);
        setInvoices(Array.isArray(data.invoices) ? data.invoices : []);
        setPresets(Array.isArray(data.presets) ? data.presets : []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/ai-billing", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          setSub(data.subscription);
          setForm(data.subscription);
          setAccess(data.access);
          setInvoices(Array.isArray(data.invoices) ? data.invoices : []);
          setPresets(Array.isArray(data.presets) ? data.presets : []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const vatRate = sub?.vatRate ?? 0.15;
  const vatPercent = round2(vatRate * 100);
  const parsedCustomSubtotal = Math.max(0, Number(customAmount) || 0);
  const isBelowMinimum = parsedCustomSubtotal < MIN_RECHARGE_USD;
  const customVat = round2(parsedCustomSubtotal * vatRate);
  const customTotal = round2(parsedCustomSubtotal + customVat);

  async function handleCreatePresetInvoice(preset: PresetPlan) {
    setCreatingInvoice(true);
    try {
      const res = await fetch("/api/ai-billing/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ presetId: preset.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to generate invoice");
      }
      showToast(`Invoice ${data.invoice.invoiceNumber} created (+${vatPercent}% VAT)!`);
      await loadBilling();
      setViewInvoice(data.invoice);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to create invoice");
    } finally {
      setCreatingInvoice(false);
    }
  }

  async function handleCreateCustomInvoice(e: React.FormEvent) {
    e.preventDefault();
    if (isBelowMinimum) {
      showToast(`Minimum recharge amount is $${MIN_RECHARGE_USD.toFixed(2)} USD.`);
      return;
    }
    setCreatingInvoice(true);
    try {
      const res = await fetch("/api/ai-billing/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: customType,
          amountUsd: parsedCustomSubtotal,
          validityDays:
            customType === "monthly_plan" ? Number(customValidityDays) || 30 : 0,
          planName: customPlanName.trim() || undefined,
          notes: customNotes.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to generate invoice");
      }
      showToast(`VAT Invoice ${data.invoice.invoiceNumber} generated!`);
      setCustomNotes("");
      setCustomPlanName("");
      await loadBilling();
      setViewInvoice(data.invoice);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to create invoice");
    } finally {
      setCreatingInvoice(false);
    }
  }

  async function handleSubmitPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!payInvoice) return;
    setBusyId(payInvoice._id);
    try {
      const res = await fetch(`/api/ai-billing/invoices/${payInvoice._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_payment",
          paymentMethod: payMethod,
          transactionId: payTrxId,
          notes: payNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to submit payment");
      }
      showToast("Payment details submitted for verification.");
      setPayInvoice(null);
      setPayTrxId("");
      setPayNotes("");
      await loadBilling();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Payment submission failed");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarkPaid(inv: AiInvoiceDTO) {
    setBusyId(inv._id);
    try {
      const res = await fetch(`/api/ai-billing/invoices/${inv._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "mark_paid",
          paymentMethod: inv.paymentMethod || "card",
          transactionId: inv.transactionId || "",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to mark paid");
      }
      showToast(
        data.alreadyCredited
          ? "Invoice already paid & credited."
          : `Invoice ${inv.invoiceNumber} marked PAID — USD wallet/plan activated!`
      );
      if (viewInvoice?._id === inv._id) {
        setViewInvoice(data.invoice);
      }
      await loadBilling();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to mark paid");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteInvoice(inv: AiInvoiceDTO) {
    setBusyId(inv._id);
    try {
      const res = await fetch(`/api/ai-billing/invoices/${inv._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to delete invoice");
      }
      showToast("Invoice deleted.");
      if (viewInvoice?._id === inv._id) setViewInvoice(null);
      await loadBilling();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    if ((form.monthlyFeeUsd ?? 0) < MIN_RECHARGE_USD) {
      showToast(`Monthly fee must be at least $${MIN_RECHARGE_USD.toFixed(2)} USD.`);
      return;
    }
    setSavingSettings(true);
    try {
      const res = await fetch("/api/ai-billing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to save billing settings");
      }
      setSub(data.subscription);
      setForm(data.subscription);
      setAccess(data.access);
      showToast("AI subscription & USD VAT settings saved!");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleToggleSuspend() {
    if (!sub) return;
    const nextStatus = sub.status === "suspended" ? "active" : "suspended";
    const res = await fetch("/api/ai-billing", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      setSub(data.subscription);
      setForm(data.subscription);
      setAccess(data.access);
      showToast(
        nextStatus === "suspended"
          ? "AI Chatbot suspended — visitors will see recharge notice."
          : "AI Chatbot reactivated!"
      );
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-3xl p-10 border border-slate-100 flex items-center justify-center gap-2 text-slate-500 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-teal-600" />
        Loading AI subscription &amp; USD billing...
      </div>
    );
  }

  const isBlocked = !access?.allowed;
  const expiryMeta = getExpiryMeta(sub?.expiresAt);

  return (
    <div className="space-y-6">
      {/* Main Screen Content (hidden while printing invoice modal) */}
      <div className="space-y-6 no-print">
        {/* Status Alert Banner */}
        <div
          className={`rounded-3xl p-5 border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
            isBlocked
              ? "bg-amber-50 border-amber-300 text-amber-950"
              : "bg-emerald-50 border-emerald-200 text-emerald-950"
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                isBlocked
                  ? "bg-amber-200/80 text-amber-900"
                  : "bg-emerald-200/70 text-emerald-800"
              }`}
            >
              {isBlocked ? (
                <ShieldAlert className="w-5 h-5" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="font-bold text-base">
                {isBlocked
                  ? `AI Chatbot Blocked — ${
                      access?.reason === "unpaid_invoice"
                        ? `Unpaid Invoice (${access.unpaidInvoice?.invoiceNumber || "Pay First"} — ${fmtUsd(access.unpaidInvoice?.totalUsd ?? 0)} USD)`
                        : access?.reason === "suspended"
                          ? "Subscription Suspended"
                          : access?.reason === "expired"
                            ? "Subscription Expired"
                            : "Low Balance / Recharge Required"
                    }`
                  : "AI Chatbot Subscription Active"}
              </h2>
              <p className="text-xs opacity-90 mt-0.5">
                {isBlocked
                  ? `Free usage is disabled. Visitors on Website, Messenger & WhatsApp currently see: "${
                      access?.messageEn ||
                      "Your balance is low. Please recharge (minimum $10.00 USD) to continue using AI Assistant."
                    }"`
                  : `Paid USD mode active (${sub?.billingMode}). Minimum recharge: ${fmtUsd(
                      MIN_RECHARGE_USD
                    )}. All invoices add ${vatPercent}% VAT.`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={loadBilling}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/80 hover:bg-white border border-slate-200 text-xs font-semibold text-slate-700"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleToggleSuspend}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors ${
                sub?.status === "suspended"
                  ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                  : "bg-rose-600 hover:bg-rose-700 text-white"
              }`}
            >
              {sub?.status === "suspended" ? "Resume AI" : "Suspend AI"}
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0A1D37] hover:bg-slate-800 text-white text-xs font-semibold"
            >
              {settingsOpen ? "Hide Settings" : "Billing Settings"}
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>AI Wallet Balance (USD)</span>
              <Wallet className="w-4 h-4 text-teal-600" />
            </div>
            <p
              className={`text-2xl font-extrabold mt-2 ${
                (sub?.balanceUsd ?? 0) <= (sub?.lowBalanceThresholdUsd ?? 2)
                  ? "text-rose-600"
                  : "text-teal-700"
              }`}
            >
              {fmtUsd(sub?.balanceUsd ?? 0)}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Rate: {fmtRateUsd(sub?.costPerReplyUsd ?? 0.02)} / reply
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Monthly Expiry</span>
              <CreditCard className="w-4 h-4 text-sky-600" />
            </div>
            <p className="text-lg font-extrabold text-[#0A1D37] mt-2 truncate">
              {fmtDate(sub?.expiresAt)}
            </p>
            <p
              className={`text-[11px] font-bold mt-1 ${
                expiryMeta.tone === "emerald"
                  ? "text-emerald-600"
                  : expiryMeta.tone === "amber"
                    ? "text-amber-600"
                    : "text-rose-600"
              }`}
            >
              {expiryMeta.label}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>Billed Replies</span>
              <Receipt className="w-4 h-4 text-indigo-600" />
            </div>
            <p className="text-2xl font-extrabold text-indigo-700 mt-2">
              {sub?.totalRepliesBilled ?? 0}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Total Spent: {fmtUsd(sub?.totalSpentUsd ?? 0)}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
              <span>VAT Rate</span>
              <FileText className="w-4 h-4 text-amber-600" />
            </div>
            <p className="text-2xl font-extrabold text-amber-600 mt-2">
              {vatPercent}%
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Min recharge: {fmtUsd(MIN_RECHARGE_USD)} USD
            </p>
          </div>
        </div>

        {/* Billing Settings Panel (Collapsible) */}
        {settingsOpen && form && (
          <form
            onSubmit={handleSaveSettings}
            className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[#0A1D37]">
                Subscription, USD Pricing &amp; VAT Settings
              </h3>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.enabled}
                  onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                  className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                Enforce Paid Billing (Block Free Usage)
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Billing Mode
                </label>
                <select
                  value={form.billingMode}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      billingMode: e.target.value as AiSubscriptionDTO["billingMode"],
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="balance">Pay-As-You-Go (Wallet Balance)</option>
                  <option value="monthly">Monthly Plan (Expiry Date)</option>
                  <option value="both">Both (Plan + Balance)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Cost per AI Reply (USD)
                </label>
                <input
                  type="number"
                  min={0}
                  step="0.001"
                  value={form.costPerReplyUsd}
                  onChange={(e) =>
                    setForm({ ...form, costPerReplyUsd: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Monthly Fee (USD, min $10)
                </label>
                <input
                  type="number"
                  min={MIN_RECHARGE_USD}
                  step="0.01"
                  value={form.monthlyFeeUsd}
                  onChange={(e) =>
                    setForm({ ...form, monthlyFeeUsd: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  VAT Rate (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.5"
                  value={round2((form.vatRate ?? 0.15) * 100)}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      vatRate: Math.min(1, Math.max(0, Number(e.target.value) / 100)),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Subscription Expiry Date
                </label>
                <input
                  type="date"
                  value={form.expiresAt ? form.expiresAt.slice(0, 10) : ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      expiresAt: e.target.value
                        ? new Date(`${e.target.value}T23:59:59.000Z`).toISOString()
                        : null,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Vendor / Provider Name (Invoice From)
                </label>
                <input
                  type="text"
                  value={form.vendorName}
                  onChange={(e) => setForm({ ...form, vendorName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Vendor BIN / VAT Reg. No. (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 001234567-0101"
                  value={form.vendorBin}
                  onChange={(e) => setForm({ ...form, vendorBin: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Client / Hospital Name (Bill To)
                </label>
                <input
                  type="text"
                  value={form.clientName}
                  onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Client Address
                </label>
                <input
                  type="text"
                  value={form.clientAddress}
                  onChange={(e) => setForm({ ...form, clientAddress: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Subscription Expiry Date
                </label>
                <input
                  type="date"
                  value={form.expiresAt ? form.expiresAt.slice(0, 10) : ""}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      expiresAt: e.target.value
                        ? new Date(`${e.target.value}T23:59:59.000Z`).toISOString()
                        : null,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Low Balance Message (English)
                </label>
                <textarea
                  rows={2}
                  value={form.lowBalanceMessageEn}
                  onChange={(e) =>
                    setForm({ ...form, lowBalanceMessageEn: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Low Balance Message (Bangla)
                </label>
                <textarea
                  rows={2}
                  value={form.lowBalanceMessageBn}
                  onChange={(e) =>
                    setForm({ ...form, lowBalanceMessageBn: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Payment Instructions (shown on invoice)
              </label>
              <textarea
                rows={2}
                value={form.paymentInstructions}
                onChange={(e) =>
                  setForm({ ...form, paymentInstructions: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={async () => {
                  const res = await fetch("/api/ai-billing", {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ resetBalance: true }),
                  });
                  const data = await res.json();
                  if (res.ok && data.ok) {
                    setSub(data.subscription);
                    setForm(data.subscription);
                    setAccess(data.access);
                    showToast("Wallet reset to $0.00 & expiry cleared.");
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold cursor-pointer"
              >
                Reset Balance to $0 &amp; Clear Expiry
              </button>
              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold"
              >
                {savingSettings ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Settings
              </button>
            </div>
          </form>
        )}

        {/* Preset Plans + Custom USD VAT Invoice Generator */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-7 space-y-3">
            <h3 className="font-bold text-base text-[#0A1D37]">
              Monthly Plans &amp; Recharges (1-Month Expiry · +{vatPercent}% VAT · Min $10)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {presets.map((preset) => {
                const subAmt =
                  preset.id === "monthly_15" &&
                  (sub?.monthlyFeeUsd ?? 0) >= MIN_RECHARGE_USD
                    ? sub!.monthlyFeeUsd
                    : preset.subtotalUsd;
                const vat = round2(subAmt * vatRate);
                const total = round2(subAmt + vat);
                return (
                  <div
                    key={preset.id}
                    className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-sm text-[#0A1D37]">
                          {preset.name}
                        </h4>
                        {preset.badge && (
                          <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 text-[10px] font-bold border border-teal-200">
                            {preset.badge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600">{preset.description}</p>
                      <div className="pt-2 border-t border-slate-100 text-xs space-y-1">
                        <div className="flex justify-between text-slate-600">
                          <span>Subtotal</span>
                          <span>{fmtUsd(subAmt)}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>VAT ({vatPercent}%)</span>
                          <span>{fmtUsd(vat)}</span>
                        </div>
                        <div className="flex justify-between font-extrabold text-[#0A1D37] text-sm pt-1">
                          <span>Total Payable</span>
                          <span>{fmtUsd(total)} USD</span>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={creatingInvoice}
                      onClick={() => handleCreatePresetInvoice(preset)}
                      className="w-full py-2.5 rounded-xl bg-[#0A1D37] hover:bg-teal-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Generate {vatPercent}% VAT Invoice
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleCreateCustomInvoice}
            className="xl:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4 h-fit"
          >
            <h3 className="font-bold text-base text-[#0A1D37] flex items-center gap-2">
              <FileText className="w-4 h-4 text-teal-600" />
              Custom Recharge / Plan Invoice (USD)
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Invoice Type
                </label>
                <select
                  value={customType}
                  onChange={(e) =>
                    setCustomType(e.target.value as "recharge" | "monthly_plan")
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                >
                  <option value="recharge">Wallet Recharge</option>
                  <option value="monthly_plan">Monthly Plan</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Amount (USD, min $10)
                </label>
                <input
                  type="number"
                  min={MIN_RECHARGE_USD}
                  step="0.01"
                  required
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border text-sm ${
                    isBelowMinimum ? "border-rose-400 bg-rose-50/40" : "border-slate-200"
                  }`}
                />
              </div>
            </div>

            {isBelowMinimum && (
              <p className="text-xs font-semibold text-rose-600">
                Minimum recharge amount is ${MIN_RECHARGE_USD.toFixed(2)} USD.
              </p>
            )}

            {customType === "monthly_plan" ? (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Validity (Days — 30 = 1 Month)
                </label>
                <input
                  type="number"
                  min={1}
                  max={365}
                  value={customValidityDays}
                  onChange={(e) => setCustomValidityDays(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            ) : (
              <p className="text-[11px] font-semibold text-slate-500">
                ⏱️ Validity: <strong>1 Month (30 days)</strong> — must be renewed every month.
              </p>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Plan Title (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Trust One Quarterly AI Recharge"
                value={customPlanName}
                onChange={(e) => setCustomPlanName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Invoice Notes (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Reference / PO number"
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs space-y-1.5">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold">{fmtUsd(parsedCustomSubtotal)}</span>
              </div>
              <div className="flex justify-between text-amber-700">
                <span>VAT ({vatPercent}%)</span>
                <span className="font-semibold">{fmtUsd(customVat)}</span>
              </div>
              <div className="flex justify-between text-[#0A1D37] font-extrabold text-sm pt-1.5 border-t border-slate-200">
                <span>Grand Total (with VAT)</span>
                <span>{fmtUsd(customTotal)} USD</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={creatingInvoice || isBelowMinimum}
              className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {creatingInvoice && <Loader2 className="w-4 h-4 animate-spin" />}
              Create Invoice ({fmtUsd(customTotal)} USD)
            </button>
          </form>
        </div>

        {/* Invoices Table */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
            <h3 className="font-bold text-base text-[#0A1D37]">
              Payment Invoices ({invoices.length})
            </h3>
            <span className="text-xs text-slate-500">
              Mark an invoice Paid to auto-credit USD wallet / extend subscription
            </span>
          </div>

          {invoices.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No invoices yet. Generate a recharge (min $10.00 USD) or monthly plan invoice above to activate AI chat.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Invoice</th>
                    <th className="px-4 py-3">Plan / Type</th>
                    <th className="px-4 py-3">Subtotal</th>
                    <th className="px-4 py-3">VAT ({vatPercent}%)</th>
                    <th className="px-4 py-3">Total (USD)</th>
                    <th className="px-4 py-3">Payment / TrxID</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.map((inv) => (
                    <tr key={inv._id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="font-bold text-[#0A1D37]">{inv.invoiceNumber}</div>
                        <div className="text-[11px] text-slate-400">
                          {fmtDate(inv.issuedAt)}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800">{inv.planName}</div>
                        <div className="text-[11px] text-slate-500">
                          {inv.validityDays === 30 || !inv.validityDays
                            ? "1 Month validity"
                            : `${inv.validityDays}d validity`}
                          {inv.creditAmountUsd > 0
                            ? ` · Credit ${fmtUsd(inv.creditAmountUsd)}`
                            : ""}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                        {fmtUsd(inv.subtotalUsd)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-amber-700 font-semibold">
                        {fmtUsd(inv.vatAmountUsd)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-extrabold text-[#0A1D37]">
                        {fmtUsd(inv.totalUsd)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                        {inv.paymentMethod ? (
                          <span className="uppercase font-semibold">{inv.paymentMethod}</span>
                        ) : (
                          "—"
                        )}
                        {inv.transactionId && (
                          <div className="text-[11px] text-slate-500 font-mono">
                            {inv.transactionId}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {statusBadge(inv.status)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setViewInvoice(inv)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold inline-flex items-center gap-1 cursor-pointer"
                            title="View / Print VAT Invoice"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            Invoice
                          </button>

                          {inv.status !== "paid" && inv.status !== "cancelled" && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setPayInvoice(inv);
                                  setPayMethod(inv.paymentMethod || "card");
                                  setPayTrxId(inv.transactionId || "");
                                  setPayNotes(inv.notes || "");
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold cursor-pointer"
                              >
                                Submit Pay
                              </button>
                              <button
                                type="button"
                                disabled={busyId === inv._id}
                                onClick={() => handleMarkPaid(inv)}
                                className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                              >
                                {busyId === inv._id && (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                )}
                                Mark Paid
                              </button>
                              <button
                                type="button"
                                disabled={busyId === inv._id}
                                onClick={() => handleDeleteInvoice(inv)}
                                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                                title="Delete unpaid invoice"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Submit Payment Modal */}
      {payInvoice && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 no-print">
          <form
            onSubmit={handleSubmitPayment}
            className="w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base text-[#0A1D37]">
                Submit Payment — {payInvoice.invoiceNumber}
              </h3>
              <button
                type="button"
                onClick={() => setPayInvoice(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 text-xs flex justify-between font-bold text-[#0A1D37]">
              <span>
                Total Payable (incl. {round2(payInvoice.vatRate * 100)}% VAT)
              </span>
              <span>{fmtUsd(payInvoice.totalUsd)} USD</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Payment Method
              </label>
              <select
                value={payMethod}
                onChange={(e) =>
                  setPayMethod(e.target.value as typeof payMethod)
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              >
                <option value="card">Card (Visa / Mastercard)</option>
                <option value="merchant">Merchant Account</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Transaction ID / Reference *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. TXN-98421055"
                value={payTrxId}
                onChange={(e) => setPayTrxId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Notes (Optional)
              </label>
              <input
                type="text"
                value={payNotes}
                onChange={(e) => setPayNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPayInvoice(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === payInvoice._id}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                {busyId === payInvoice._id && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                )}
                Save Payment Proof
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable 15% VAT Invoice Modal (USD) */}
      {viewInvoice && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto vat-invoice-overlay">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden my-auto vat-invoice-print">
            {/* Toolbar (hidden on print) */}
            <div className="px-6 py-3 bg-[#0A1D37] text-white flex items-center justify-between no-print">
              <span className="text-xs font-bold">
                Tax / VAT Invoice Preview — USD ({round2(viewInvoice.vatRate * 100)}% VAT)
              </span>
              <div className="flex items-center gap-2">
                {viewInvoice.status !== "paid" &&
                  viewInvoice.status !== "cancelled" && (
                    <button
                      type="button"
                      onClick={() => handleMarkPaid(viewInvoice)}
                      disabled={busyId === viewInvoice._id}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold"
                    >
                      Mark Paid &amp; Activate
                    </button>
                  )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#0A1D37] text-xs font-bold"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
                <button
                  type="button"
                  onClick={() => setViewInvoice(null)}
                  className="p-1.5 rounded-lg hover:bg-white/15"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Printable Body */}
            <div className="p-8 space-y-6 text-slate-800">
              <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-slate-200 pb-6">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#0A1D37] tracking-tight">
                    TAX INVOICE
                  </h2>
                  <p className="text-xs font-semibold text-teal-700 mt-1">
                    {viewInvoice.vendorName}
                  </p>
                  {viewInvoice.vendorBin && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      BIN / VAT Reg.: {viewInvoice.vendorBin}
                    </p>
                  )}
                </div>
                <div className="sm:text-right text-xs space-y-1">
                  <div className="font-extrabold text-sm text-[#0A1D37]">
                    {viewInvoice.invoiceNumber}
                  </div>
                  <div className="text-slate-600">
                    Currency: <strong>USD ($)</strong>
                  </div>
                  <div className="text-slate-600">
                    Issued: <strong>{fmtDate(viewInvoice.issuedAt)}</strong>
                  </div>
                  <div className="text-slate-600">
                    Due Date: <strong>{fmtDate(viewInvoice.dueDate)}</strong>
                  </div>
                  <div className="pt-1">{statusBadge(viewInvoice.status)}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Bill To
                  </p>
                  <p className="font-bold text-sm text-[#0A1D37]">
                    {viewInvoice.clientName}
                  </p>
                  <p className="text-slate-600 mt-0.5">{viewInvoice.clientAddress}</p>
                  <p className="text-slate-600">Phone: {viewInvoice.clientPhone}</p>
                  <p className="text-slate-600">Email: {viewInvoice.clientEmail}</p>
                </div>
                <div className="sm:text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Payment Summary
                  </p>
                  <p className="text-slate-700">
                    Method:{" "}
                    <strong className="uppercase">
                      {viewInvoice.paymentMethod || "Pending"}
                    </strong>
                  </p>
                  <p className="text-slate-700">
                    Transaction ID:{" "}
                    <strong className="font-mono">
                      {viewInvoice.transactionId || "—"}
                    </strong>
                  </p>
                  {viewInvoice.paidAt && (
                    <p className="text-emerald-700 font-semibold mt-0.5">
                      Paid On: {fmtDate(viewInvoice.paidAt)}
                    </p>
                  )}
                </div>
              </div>

              <table className="w-full text-xs border border-slate-200 rounded-xl overflow-hidden">
                <thead className="bg-slate-100 text-slate-600 uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3 text-left">Description</th>
                    <th className="px-4 py-3 text-center">Qty</th>
                    <th className="px-4 py-3 text-right">Amount (USD)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-slate-200">
                    <td className="px-4 py-4">
                      <div className="font-bold text-[#0A1D37]">
                        {viewInvoice.planName}
                      </div>
                      <div className="text-slate-500 mt-0.5">
                        {viewInvoice.description}
                      </div>
                      <div className="text-[11px] text-teal-700 font-semibold mt-1">
                        Validity:{" "}
                        {viewInvoice.validityDays === 30 || !viewInvoice.validityDays
                          ? "1 Month (Monthly Renewal Required)"
                          : `${viewInvoice.validityDays} Days`}
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">1</td>
                    <td className="px-4 py-4 text-right font-semibold">
                      {fmtUsd(viewInvoice.subtotalUsd)}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="flex justify-end">
                <div className="w-full sm:w-72 space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span>{fmtUsd(viewInvoice.subtotalUsd)}</span>
                  </div>
                  <div className="flex justify-between text-amber-700 font-semibold">
                    <span>VAT ({round2(viewInvoice.vatRate * 100)}%)</span>
                    <span>{fmtUsd(viewInvoice.vatAmountUsd)}</span>
                  </div>
                  <div className="flex justify-between text-base font-extrabold text-[#0A1D37] pt-2 border-t-2 border-[#0A1D37]">
                    <span>Total Payable</span>
                    <span>{fmtUsd(viewInvoice.totalUsd)} USD</span>
                  </div>
                </div>
              </div>

              {(sub?.paymentInstructions || viewInvoice.notes) && (
                <div className="pt-4 border-t border-slate-200 text-[11px] text-slate-600 space-y-1.5">
                  {sub?.paymentInstructions && (
                    <p>
                      <strong>Payment Instructions:</strong>{" "}
                      {sub.paymentInstructions}
                    </p>
                  )}
                  {viewInvoice.notes && (
                    <p>
                      <strong>Notes:</strong> {viewInvoice.notes}
                    </p>
                  )}
                </div>
              )}

              <p className="text-center text-[10px] text-slate-400 pt-2">
                Computer-generated USD tax invoice including{" "}
                {round2(viewInvoice.vatRate * 100)}% VAT. No signature required.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
