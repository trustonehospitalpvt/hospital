import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import {
  DEFAULT_VAT_RATE,
  MIN_RECHARGE_USD,
  SUBSCRIPTION_PLAN_PRESETS,
  calculateVatBreakdown,
  generateInvoiceNumber,
  getOrCreateAiSubscription,
} from "@/lib/ai-billing";
import AiInvoice from "@/models/AiInvoice";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    await connectDB();
    const invoices = await AiInvoice.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    return NextResponse.json(
      { ok: true, currency: "USD", minRechargeUsd: MIN_RECHARGE_USD, invoices },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Failed to load invoices",
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const body = await req.json();
    const sub = await getOrCreateAiSubscription();
    const vatRate =
      typeof sub.vatRate === "number" && sub.vatRate >= 0 && sub.vatRate <= 1
        ? sub.vatRate
        : DEFAULT_VAT_RATE;

    let type: "recharge" | "monthly_plan" = "recharge";
    let planName = "Custom Recharge";
    let description = "";
    let subtotalUsd = 0;
    let creditAmountUsd = 0;
    let validityDays = 0;

    if (typeof body.presetId === "string" && body.presetId.trim()) {
      const preset = SUBSCRIPTION_PLAN_PRESETS.find(
        (p) => p.id === body.presetId.trim()
      );
      if (!preset) {
        return NextResponse.json(
          { error: "Selected subscription plan not found." },
          { status: 400 }
        );
      }
      type = preset.type;
      planName = preset.name;
      description = preset.description;
      subtotalUsd =
        preset.id === "monthly_15" && sub.monthlyFeeUsd >= MIN_RECHARGE_USD
          ? sub.monthlyFeeUsd
          : preset.subtotalUsd;
      creditAmountUsd = preset.creditAmountUsd;
      validityDays = preset.validityDays;
    } else {
      type = body.type === "monthly_plan" ? "monthly_plan" : "recharge";
      const amount = Number(body.amountUsd);
      if (!Number.isFinite(amount) || amount < MIN_RECHARGE_USD) {
        return NextResponse.json(
          {
            error: `Minimum recharge/plan amount is $${MIN_RECHARGE_USD.toFixed(2)} USD.`,
          },
          { status: 400 }
        );
      }
      subtotalUsd = amount;
      planName =
        typeof body.planName === "string" && body.planName.trim()
          ? body.planName.trim()
          : type === "monthly_plan"
            ? "Custom Monthly Plan"
            : "Custom Wallet Recharge";
      // Every recharge / plan always carries 1-month (30-day) validity and must be paid monthly
      validityDays = Math.max(1, Math.min(365, Number(body.validityDays) || 30));
      creditAmountUsd =
        type === "recharge"
          ? amount
          : Math.max(0, Number(body.creditAmountUsd) || 0);
      description =
        typeof body.description === "string" && body.description.trim()
          ? body.description.trim()
          : type === "monthly_plan"
            ? `${validityDays === 30 ? "1-Month" : `${validityDays}-Day`} AI Chatbot Subscription${
                creditAmountUsd > 0
                  ? ` + $${creditAmountUsd.toFixed(2)} USD Credit`
                  : ""
              }`
            : `AI Wallet Recharge — $${amount.toFixed(2)} USD Credit · Valid ${
                validityDays === 30 ? "1 Month" : `${validityDays} Days`
              } (Monthly Renewal)`;
    }

    // Double-check minimum $10 USD even on preset paths
    if (subtotalUsd < MIN_RECHARGE_USD) {
      return NextResponse.json(
        {
          error: `Minimum recharge/plan amount is $${MIN_RECHARGE_USD.toFixed(2)} USD.`,
        },
        { status: 400 }
      );
    }

    // Always compute 15% VAT server-side in USD
    const totals = calculateVatBreakdown(subtotalUsd, vatRate);
    const invoiceNumber = await generateInvoiceNumber();
    const notes = typeof body.notes === "string" ? body.notes.trim() : "";

    const invoice = await AiInvoice.create({
      invoiceNumber,
      currency: "USD",
      type,
      planName,
      description,
      creditAmountUsd,
      validityDays,
      subtotalUsd: totals.subtotalUsd,
      vatRate: totals.vatRate,
      vatAmountUsd: totals.vatAmountUsd,
      totalUsd: totals.totalUsd,
      status: "unpaid",
      paymentMethod: "",
      transactionId: "",
      issuedAt: new Date(),
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      clientName: sub.clientName || "Trust One Hospital (Pvt.)",
      clientAddress: sub.clientAddress || "Hospital Road, Maijdee, Noakhali",
      clientPhone: sub.clientPhone || "01895-613801",
      clientEmail: sub.clientEmail || "trustonehospitalpvt@gmail.com",
      vendorName: sub.vendorName || "AlpoSoft AI Solutions",
      vendorBin: sub.vendorBin || "",
      notes,
      credited: false,
    });

    return NextResponse.json({ ok: true, invoice }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Failed to create invoice",
      },
      { status: 400 }
    );
  }
}
