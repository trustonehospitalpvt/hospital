import { connectDB } from "@/lib/mongodb";
import AiSubscription, {
  type BillingMode,
  type IAiSubscription,
} from "@/models/AiSubscription";
import AiInvoice from "@/models/AiInvoice";

export const DEFAULT_VAT_RATE = 0.15;
export const MIN_RECHARGE_USD = 10;
export const DEFAULT_CURRENCY = "USD";

export interface SubscriptionPlanPreset {
  id: string;
  name: string;
  type: "recharge" | "monthly_plan";
  description: string;
  subtotalUsd: number;
  creditAmountUsd: number;
  validityDays: number;
  badge?: string;
}

export const SUBSCRIPTION_PLAN_PRESETS: SubscriptionPlanPreset[] = [
  {
    id: "recharge_10",
    name: "Starter Recharge (1 Month)",
    type: "recharge",
    description: "AI Wallet Recharge — $10.00 USD Credit · Valid 1 Month (Monthly Renewal)",
    subtotalUsd: 10,
    creditAmountUsd: 10,
    validityDays: 30,
  },
  {
    id: "recharge_25",
    name: "Standard Recharge (1 Month)",
    type: "recharge",
    description: "AI Wallet Recharge — $25.00 USD Credit · Valid 1 Month (Monthly Renewal)",
    subtotalUsd: 25,
    creditAmountUsd: 25,
    validityDays: 30,
    badge: "Popular",
  },
  {
    id: "monthly_15",
    name: "Monthly Unlimited Plan",
    type: "monthly_plan",
    description: "1-Month AI Chatbot Subscription (Web, Messenger & WhatsApp)",
    subtotalUsd: 15,
    creditAmountUsd: 0,
    validityDays: 30,
    badge: "Best Value",
  },
  {
    id: "pro_50",
    name: "Hospital Pro Pack (1 Month)",
    type: "monthly_plan",
    description: "1-Month Subscription + $25.00 USD AI Wallet Recharge Credit",
    subtotalUsd: 50,
    creditAmountUsd: 25,
    validityDays: 30,
  },
];

export function addOneMonth(base: Date): Date {
  const next = new Date(base.getTime());
  next.setMonth(next.getMonth() + 1);
  return next;
}

export function roundUsd(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function roundMicroUsd(value: number): number {
  return Math.round((value + Number.EPSILON) * 10000) / 10000;
}

export function calculateVatBreakdown(
  subtotalUsd: number,
  vatRate = DEFAULT_VAT_RATE
): {
  subtotalUsd: number;
  vatRate: number;
  vatAmountUsd: number;
  totalUsd: number;
} {
  const safeSubtotal = roundUsd(Math.max(0, Number(subtotalUsd) || 0));
  const safeRate = Math.min(1, Math.max(0, Number(vatRate) || 0));
  const vatAmountUsd = roundUsd(safeSubtotal * safeRate);
  const totalUsd = roundUsd(safeSubtotal + vatAmountUsd);
  return {
    subtotalUsd: safeSubtotal,
    vatRate: safeRate,
    vatAmountUsd,
    totalUsd,
  };
}

export function formatUsd(amount: number): string {
  return `$${roundUsd(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export async function generateInvoiceNumber(): Promise<string> {
  await connectDB();
  const year = new Date().getFullYear();
  const count = await AiInvoice.countDocuments();
  const rand = Math.floor(100 + Math.random() * 900);
  return `INV-${year}-${String(count + 1).padStart(4, "0")}-${rand}`;
}

export async function getOrCreateAiSubscription(): Promise<IAiSubscription> {
  await connectDB();
  let sub = await AiSubscription.findOne({ key: "primary" });
  if (!sub) {
    try {
      sub = await AiSubscription.create({
        key: "primary",
        currency: "USD",
        enabled: true,
        status: "active",
        billingMode: "both",
        planName: "Monthly Subscription",
        balanceUsd: 0,
        costPerReplyUsd: 0.02,
        monthlyFeeUsd: 15,
        vatRate: DEFAULT_VAT_RATE,
        expiresAt: null,
        lowBalanceThresholdUsd: 2,
      });
    } catch {
      // Handle rare concurrent upsert race
      sub = await AiSubscription.findOne({ key: "primary" });
      if (!sub) throw new Error("Failed to initialize AI subscription record.");
    }
  } else {
    // Ensure legacy BDT-era documents cleanly initialize USD defaults
    let dirty = false;
    if (sub.currency !== "USD") {
      sub.currency = "USD";
      dirty = true;
    }
    if (typeof sub.balanceUsd !== "number" || Number.isNaN(sub.balanceUsd)) {
      sub.balanceUsd = 0;
      dirty = true;
    }
    if (
      typeof sub.costPerReplyUsd !== "number" ||
      Number.isNaN(sub.costPerReplyUsd)
    ) {
      sub.costPerReplyUsd = 0.02;
      dirty = true;
    }
    if (
      typeof sub.monthlyFeeUsd !== "number" ||
      Number.isNaN(sub.monthlyFeeUsd) ||
      sub.monthlyFeeUsd < MIN_RECHARGE_USD
    ) {
      sub.monthlyFeeUsd = 15;
      dirty = true;
    }
    if (
      typeof sub.lowBalanceThresholdUsd !== "number" ||
      Number.isNaN(sub.lowBalanceThresholdUsd)
    ) {
      sub.lowBalanceThresholdUsd = 2;
      dirty = true;
    }
    if (
      !sub.paymentInstructions ||
      /(bkash|nagad|paypal|wise|bank wire)/i.test(sub.paymentInstructions)
    ) {
      sub.paymentInstructions =
        "Pay in USD via Card (Visa / Mastercard) or Merchant Account. Submit the Transaction ID / Reference after payment to activate your subscription. Minimum recharge is $10.00 USD.";
      dirty = true;
    }
    // Enforce mandatory 1-month expiry cycle (every payment must be renewed monthly)
    if (sub.billingMode === "balance") {
      sub.billingMode = "both";
      if (!sub.expiresAt && (sub.balanceUsd ?? 0) > 0) {
        sub.expiresAt = addOneMonth(new Date());
      }
      dirty = true;
    }
    if (dirty) {
      await sub.save().catch(() => {});
    }
  }
  return sub;
}

export type AiBlockReason =
  | "unpaid_invoice"
  | "low_balance"
  | "expired"
  | "suspended";

export interface AiAccessCheck {
  allowed: boolean;
  reason?: AiBlockReason;
  shouldChargePerReply: boolean;
  currency: "USD";
  billingMode: BillingMode;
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

export async function checkAiAccess(): Promise<AiAccessCheck> {
  const sub = await getOrCreateAiSubscription();
  const balanceUsd = roundMicroUsd(sub.balanceUsd ?? 0);
  const costPerReplyUsd = roundMicroUsd(sub.costPerReplyUsd ?? 0.02);
  const vatRate = sub.vatRate ?? DEFAULT_VAT_RATE;
  const expiresAtDate = sub.expiresAt ? new Date(sub.expiresAt) : null;
  const expiresAt = expiresAtDate ? expiresAtDate.toISOString() : null;
  const billingMode: BillingMode = sub.billingMode || "balance";
  const lowBalance = balanceUsd <= (sub.lowBalanceThresholdUsd ?? 2);

  const defaultBn =
    sub.lowBalanceMessageBn?.trim() ||
    "আপনার AI ব্যালেন্স শেষ হয়ে গেছে। AI চ্যাটবট ব্যবহার চালিয়ে যেতে অনুগ্রহ করে ন্যূনতম $10 USD রিচার্জ করুন। (জরুরি তথ্য ও সিরিয়ালের জন্য কল করুন: 01895-613801)";
  const defaultEn =
    sub.lowBalanceMessageEn?.trim() ||
    "Your balance is low. Please recharge (minimum $10.00 USD) to continue using AI Assistant. (For urgent info or serial booking, please call: 01895-613801)";

  // Admin suspended subscription
  if (sub.status === "suspended") {
    return {
      allowed: false,
      reason: "suspended",
      shouldChargePerReply: false,
      currency: "USD",
      billingMode,
      balanceUsd,
      costPerReplyUsd,
      vatRate,
      minRechargeUsd: MIN_RECHARGE_USD,
      expiresAt,
      lowBalance,
      messageBn:
        "এই AI চ্যাটবট সাবস্ক্রিপশনটি সাময়িকভাবে স্থগিত করা হয়েছে। চালু করতে অনুগ্রহ করে পেমেন্ট সম্পন্ন করুন বা অ্যাডমিনের সাথে যোগাযোগ করুন। (কল: 01895-613801)",
      messageEn:
        "Your AI Assistant subscription is currently suspended. Please complete payment or recharge (minimum $10.00 USD) to reactivate. (Call: 01895-613801)",
    };
  }

  // If billing enforcement was explicitly disabled by super admin
  if (!sub.enabled) {
    return {
      allowed: true,
      shouldChargePerReply: false,
      currency: "USD",
      billingMode,
      balanceUsd,
      costPerReplyUsd,
      vatRate,
      minRechargeUsd: MIN_RECHARGE_USD,
      expiresAt,
      lowBalance,
      messageBn: defaultBn,
      messageEn: defaultEn,
    };
  }

  // Strictly block AI usage whenever there is ANY unpaid / pending-verification invoice!
  if (sub.enabled) {
    const unpaid = await AiInvoice.findOne({
      status: { $in: ["unpaid", "pending_verification"] },
    })
      .sort({ createdAt: -1 })
      .select("invoiceNumber totalUsd status")
      .lean()
      .catch(() => null);

    if (unpaid) {
      const pendingLabelEn =
        unpaid.status === "pending_verification"
          ? "awaiting payment verification"
          : "unpaid";
      const pendingLabelBn =
        unpaid.status === "pending_verification"
          ? "পেমেন্ট যাচাইয়ের অপেক্ষায় রয়েছে"
          : "অপরিশোধিত রয়েছে";
      return {
        allowed: false,
        reason: "unpaid_invoice",
        shouldChargePerReply: false,
        currency: "USD",
        billingMode,
        balanceUsd,
        costPerReplyUsd,
        vatRate,
        minRechargeUsd: MIN_RECHARGE_USD,
        expiresAt,
        lowBalance,
        unpaidInvoice: {
          invoiceNumber: unpaid.invoiceNumber,
          totalUsd: roundUsd(unpaid.totalUsd ?? 0),
          status: unpaid.status,
        },
        messageBn: `আপনার একটি ইনভয়েস ${pendingLabelBn}। AI চ্যাটবট ব্যবহার করতে অনুগ্রহ করে আগে পেমেন্ট সম্পন্ন করুন। (জরুরি তথ্য ও সিরিয়ালের জন্য কল করুন: 01895-613801)`,
        messageEn: `Payment required! You have an invoice that is ${pendingLabelEn}. Please complete payment first to continue using AI Assistant. (For urgent info or serial booking, please call: 01895-613801)`,
      };
    }
  }

  const now = Date.now();
  const isExpired =
    !expiresAtDate ||
    Number.isNaN(expiresAtDate.getTime()) ||
    expiresAtDate.getTime() < now;

  if (billingMode === "monthly") {
    if (isExpired) {
      return {
        allowed: false,
        reason: "expired",
        shouldChargePerReply: false,
        currency: "USD",
        billingMode,
        balanceUsd,
        costPerReplyUsd,
        vatRate,
        minRechargeUsd: MIN_RECHARGE_USD,
        expiresAt,
        lowBalance,
        messageBn:
          "আপনার মাসিক AI সাবস্ক্রিপশনের মেয়াদ শেষ হয়েছে। সেবা চালিয়ে যেতে অনুগ্রহ করে ন্যূনতম $10 USD পেমেন্ট/রিচার্জ করুন। (কল: 01895-613801)",
        messageEn:
          "Your AI subscription has expired and your balance is low. Please renew your plan or recharge (minimum $10.00 USD) to continue. (Call: 01895-613801)",
      };
    }
    return {
      allowed: true,
      shouldChargePerReply: false,
      currency: "USD",
      billingMode,
      balanceUsd,
      costPerReplyUsd,
      vatRate,
      minRechargeUsd: MIN_RECHARGE_USD,
      expiresAt,
      lowBalance,
      messageBn: defaultBn,
      messageEn: defaultEn,
    };
  }

  if (billingMode === "both") {
    if (isExpired) {
      return {
        allowed: false,
        reason: "expired",
        shouldChargePerReply: false,
        currency: "USD",
        billingMode,
        balanceUsd,
        costPerReplyUsd,
        vatRate,
        minRechargeUsd: MIN_RECHARGE_USD,
        expiresAt,
        lowBalance,
        messageBn:
          "আপনার AI সাবস্ক্রিপশনের মেয়াদ শেষ হয়েছে। সেবা চালু রাখতে অনুগ্রহ করে প্ল্যান রিনিউ বা রিচার্জ করুন। (কল: 01895-613801)",
        messageEn:
          "Your AI subscription has expired. Please renew or recharge (minimum $10.00 USD) to continue using AI Assistant. (Call: 01895-613801)",
      };
    }
    if (balanceUsd < costPerReplyUsd) {
      return {
        allowed: false,
        reason: "low_balance",
        shouldChargePerReply: false,
        currency: "USD",
        billingMode,
        balanceUsd,
        costPerReplyUsd,
        vatRate,
        minRechargeUsd: MIN_RECHARGE_USD,
        expiresAt,
        lowBalance: true,
        messageBn: defaultBn,
        messageEn: defaultEn,
      };
    }
    return {
      allowed: true,
      shouldChargePerReply: costPerReplyUsd > 0,
      currency: "USD",
      billingMode,
      balanceUsd,
      costPerReplyUsd,
      vatRate,
      minRechargeUsd: MIN_RECHARGE_USD,
      expiresAt,
      lowBalance,
      messageBn: defaultBn,
      messageEn: defaultEn,
    };
  }

  // Default: "balance" (Pay-As-You-Go — strictly no free usage)
  if (balanceUsd < costPerReplyUsd) {
    return {
      allowed: false,
      reason: "low_balance",
      shouldChargePerReply: false,
      currency: "USD",
      billingMode,
      balanceUsd,
      costPerReplyUsd,
      vatRate,
      minRechargeUsd: MIN_RECHARGE_USD,
      expiresAt,
      lowBalance: true,
      messageBn: defaultBn,
      messageEn: defaultEn,
    };
  }

  return {
    allowed: true,
    shouldChargePerReply: costPerReplyUsd > 0,
    currency: "USD",
    billingMode,
    balanceUsd,
    costPerReplyUsd,
    vatRate,
    minRechargeUsd: MIN_RECHARGE_USD,
    expiresAt,
    lowBalance,
    messageBn: defaultBn,
    messageEn: defaultEn,
  };
}

/**
 * Atomically deducts costPerReplyUsd from the AI wallet only if balance is sufficient.
 * Returns null if insufficient balance (prevents concurrent overdraft / free usage).
 */
export async function chargeAiReply(
  costPerReplyUsd: number
): Promise<IAiSubscription | null> {
  const charge = roundMicroUsd(Math.max(0, costPerReplyUsd));
  if (charge <= 0) {
    return getOrCreateAiSubscription();
  }
  await connectDB();
  const updated = await AiSubscription.findOneAndUpdate(
    {
      key: "primary",
      status: "active",
      balanceUsd: { $gte: charge },
    },
    {
      $inc: {
        balanceUsd: -charge,
        totalRepliesBilled: 1,
        totalSpentUsd: charge,
      },
    },
    { new: true }
  );
  if (updated) {
    const rounded = roundMicroUsd(Math.max(0, updated.balanceUsd));
    const roundedSpent = roundMicroUsd(Math.max(0, updated.totalSpentUsd));
    if (rounded !== updated.balanceUsd || roundedSpent !== updated.totalSpentUsd) {
      updated.balanceUsd = rounded;
      updated.totalSpentUsd = roundedSpent;
      await updated.save().catch(() => {});
    }
  }
  return updated;
}

/**
 * Atomically marks an invoice as paid and credits the USD subscription wallet / validity ONCE.
 */
export async function applyPaidInvoiceCredit(invoiceId: string): Promise<{
  ok: boolean;
  alreadyCredited?: boolean;
  invoice?: Record<string, unknown>;
  subscription?: Record<string, unknown>;
  error?: string;
}> {
  await connectDB();
  const existing = await AiInvoice.findById(invoiceId);
  if (!existing) {
    return { ok: false, error: "Invoice not found." };
  }
  if (existing.status === "cancelled") {
    return { ok: false, error: "Cannot mark a cancelled invoice as paid." };
  }

  // Atomic lock: only transition if not already credited
  const locked = await AiInvoice.findOneAndUpdate(
    { _id: invoiceId, credited: false },
    {
      $set: {
        status: "paid",
        credited: true,
        paidAt: new Date(),
      },
    },
    { new: true }
  );

  if (!locked) {
    const fresh = await AiInvoice.findById(invoiceId).lean();
    const sub = await getOrCreateAiSubscription();
    return {
      ok: true,
      alreadyCredited: true,
      invoice: fresh as unknown as Record<string, unknown>,
      subscription: sub.toObject() as unknown as Record<string, unknown>,
    };
  }

  const sub = await getOrCreateAiSubscription();
  const credit = roundMicroUsd(Math.max(0, locked.creditAmountUsd || 0));
  // Every payment always grants at least 1 month validity (monthly renewal required)
  const validityDays = Math.max(1, Math.floor(locked.validityDays || 30));

  const nextBalance = roundMicroUsd((sub.balanceUsd || 0) + credit);
  const existingExp = sub.expiresAt ? new Date(sub.expiresAt) : null;
  const baseDate =
    existingExp && !Number.isNaN(existingExp.getTime()) && existingExp.getTime() > Date.now()
      ? existingExp
      : new Date();
  const nextExpiresAt =
    validityDays === 30
      ? addOneMonth(baseDate)
      : new Date(baseDate.getTime() + validityDays * 24 * 60 * 60 * 1000);

  // Enforce monthly expiry on ALL plans: "monthly" if unlimited (no wallet credit), "both" if wallet credit included
  const nextBillingMode: BillingMode =
    locked.type === "monthly_plan" && credit === 0 ? "monthly" : "both";

  const updatedSub = await AiSubscription.findOneAndUpdate(
    { key: "primary" },
    {
      $set: {
        currency: "USD",
        status: "active",
        enabled: true,
        billingMode: nextBillingMode,
        planName: locked.planName || sub.planName,
        balanceUsd: nextBalance,
        expiresAt: nextExpiresAt,
      },
    },
    { new: true }
  ).lean();

  return {
    ok: true,
    alreadyCredited: false,
    invoice: locked.toObject() as unknown as Record<string, unknown>,
    subscription: updatedSub as unknown as Record<string, unknown>,
  };
}
