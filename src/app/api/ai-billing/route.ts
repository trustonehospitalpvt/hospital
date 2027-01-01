import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import {
  DEFAULT_VAT_RATE,
  MIN_RECHARGE_USD,
  SUBSCRIPTION_PLAN_PRESETS,
  checkAiAccess,
  getOrCreateAiSubscription,
  roundMicroUsd,
  roundUsd,
} from "@/lib/ai-billing";
import AiInvoice from "@/models/AiInvoice";
import AiSubscription from "@/models/AiSubscription";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const [subscription, access, invoices] = await Promise.all([
      getOrCreateAiSubscription(),
      checkAiAccess(),
      AiInvoice.find().sort({ createdAt: -1 }).limit(100).lean(),
    ]);

    return NextResponse.json(
      {
        ok: true,
        currency: "USD",
        minRechargeUsd: MIN_RECHARGE_USD,
        subscription: subscription.toObject(),
        access,
        invoices,
        presets: SUBSCRIPTION_PLAN_PRESETS,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to load AI billing info",
      },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    await getOrCreateAiSubscription();
    const body = await req.json();

    const update: Record<string, unknown> = { currency: "USD" };

    if (typeof body.enabled === "boolean") update.enabled = body.enabled;
    if (body.status === "active" || body.status === "suspended") {
      update.status = body.status;
    }
    if (
      body.billingMode === "balance" ||
      body.billingMode === "monthly" ||
      body.billingMode === "both"
    ) {
      update.billingMode = body.billingMode;
    }
    if (typeof body.planName === "string") {
      update.planName = body.planName.trim() || "Pay-As-You-Go";
    }
    if (body.costPerReplyUsd !== undefined) {
      const n = Number(body.costPerReplyUsd);
      if (Number.isFinite(n) && n >= 0) {
        update.costPerReplyUsd = roundMicroUsd(n);
      }
    }
    if (body.monthlyFeeUsd !== undefined) {
      const n = Number(body.monthlyFeeUsd);
      if (!Number.isFinite(n) || n < MIN_RECHARGE_USD) {
        return NextResponse.json(
          {
            error: `Monthly plan fee must be at least $${MIN_RECHARGE_USD.toFixed(2)} USD.`,
          },
          { status: 400 }
        );
      }
      update.monthlyFeeUsd = roundUsd(n);
    }
    if (body.vatRate !== undefined) {
      const n = Number(body.vatRate);
      if (Number.isFinite(n) && n >= 0 && n <= 1) {
        update.vatRate = n;
      } else {
        update.vatRate = DEFAULT_VAT_RATE;
      }
    }
    if (body.lowBalanceThresholdUsd !== undefined) {
      const n = Number(body.lowBalanceThresholdUsd);
      if (Number.isFinite(n) && n >= 0) {
        update.lowBalanceThresholdUsd = roundUsd(n);
      }
    }
    if (body.expiresAt === null || body.expiresAt === "") {
      if (body.expiresAt !== undefined) update.expiresAt = null;
    } else if (typeof body.expiresAt === "string") {
      const parsed = new Date(body.expiresAt);
      if (!Number.isNaN(parsed.getTime())) update.expiresAt = parsed;
    }

    for (const field of [
      "clientName",
      "clientAddress",
      "clientPhone",
      "clientEmail",
      "vendorName",
      "vendorBin",
      "paymentInstructions",
      "lowBalanceMessageBn",
      "lowBalanceMessageEn",
    ] as const) {
      if (typeof body[field] === "string") {
        update[field] = body[field].trim();
      }
    }

    if (body.resetBalance === true) {
      update.balanceUsd = 0;
      update.expiresAt = null;
    }

    const updated = await AiSubscription.findOneAndUpdate(
      { key: "primary" },
      { $set: update },
      { new: true }
    ).lean();

    const access = await checkAiAccess();

    return NextResponse.json({
      ok: true,
      currency: "USD",
      minRechargeUsd: MIN_RECHARGE_USD,
      subscription: updated,
      access,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to update AI billing settings",
      },
      { status: 400 }
    );
  }
}
