import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { applyPaidInvoiceCredit } from "@/lib/ai-billing";
import AiInvoice, { type PaymentMethod } from "@/models/AiInvoice";

export const dynamic = "force-dynamic";

const ALLOWED_METHODS = new Set<PaymentMethod>(["", "card", "merchant"]);

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid invoice ID" }, { status: 400 });
    }
    await connectDB();
    const invoice = await AiInvoice.findById(id).lean();
    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, invoice });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Failed to fetch invoice",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid invoice ID" }, { status: 400 });
    }

    await connectDB();
    const body = await req.json();
    const action = typeof body.action === "string" ? body.action : "";

    const existing = await AiInvoice.findById(id);
    if (!existing) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    const paymentMethod =
      typeof body.paymentMethod === "string" &&
      ALLOWED_METHODS.has(body.paymentMethod as PaymentMethod)
        ? (body.paymentMethod as PaymentMethod)
        : existing.paymentMethod;
    const transactionId =
      typeof body.transactionId === "string"
        ? body.transactionId.trim()
        : existing.transactionId;
    const notes =
      typeof body.notes === "string" ? body.notes.trim() : existing.notes;

    if (action === "submit_payment") {
      if (existing.status === "paid") {
        return NextResponse.json(
          { error: "Invoice is already paid." },
          { status: 400 }
        );
      }
      if (existing.status === "cancelled") {
        return NextResponse.json(
          { error: "Cancelled invoice cannot accept payment." },
          { status: 400 }
        );
      }
      if (!paymentMethod || !transactionId) {
        return NextResponse.json(
          { error: "Payment method and Transaction ID are required." },
          { status: 400 }
        );
      }
      existing.paymentMethod = paymentMethod;
      existing.transactionId = transactionId;
      existing.notes = notes;
      existing.status = "pending_verification";
      await existing.save();
      return NextResponse.json({ ok: true, invoice: existing.toObject() });
    }

    if (action === "mark_paid") {
      if (paymentMethod) existing.paymentMethod = paymentMethod;
      if (transactionId) existing.transactionId = transactionId;
      if (notes !== undefined) existing.notes = notes;
      await existing.save();

      const result = await applyPaidInvoiceCredit(id);
      if (!result.ok) {
        return NextResponse.json(
          { ok: false, error: result.error || "Failed to mark paid" },
          { status: 400 }
        );
      }
      return NextResponse.json({
        ok: true,
        alreadyCredited: result.alreadyCredited,
        invoice: result.invoice,
        subscription: result.subscription,
      });
    }

    if (action === "cancel") {
      if (existing.status === "paid") {
        return NextResponse.json(
          { error: "Cannot cancel an already paid invoice." },
          { status: 400 }
        );
      }
      existing.status = "cancelled";
      if (notes !== undefined) existing.notes = notes;
      await existing.save();
      return NextResponse.json({ ok: true, invoice: existing.toObject() });
    }

    return NextResponse.json(
      { error: "Unsupported action. Use submit_payment, mark_paid, or cancel." },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Failed to update invoice",
      },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid invoice ID" }, { status: 400 });
    }
    await connectDB();
    const existing = await AiInvoice.findById(id);
    if (!existing) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }
    if (existing.status === "paid") {
      return NextResponse.json(
        { error: "Paid invoices cannot be deleted for accounting integrity." },
        { status: 400 }
      );
    }
    await AiInvoice.findByIdAndDelete(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Failed to delete invoice",
      },
      { status: 500 }
    );
  }
}
