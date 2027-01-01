import mongoose, { Schema, Document, Model } from "mongoose";

export type InvoiceType = "recharge" | "monthly_plan";
export type InvoiceStatus =
  | "unpaid"
  | "pending_verification"
  | "paid"
  | "cancelled";
export type PaymentMethod = "" | "card" | "merchant";

export interface IAiInvoice extends Document {
  invoiceNumber: string;
  currency: "USD";
  type: InvoiceType;
  planName: string;
  description: string;
  creditAmountUsd: number;
  validityDays: number;
  subtotalUsd: number;
  vatRate: number;
  vatAmountUsd: number;
  totalUsd: number;
  status: InvoiceStatus;
  paymentMethod: PaymentMethod;
  transactionId: string;
  paidAt: Date | null;
  issuedAt: Date;
  dueDate: Date;
  clientName: string;
  clientAddress: string;
  clientPhone: string;
  clientEmail: string;
  vendorName: string;
  vendorBin: string;
  notes: string;
  credited: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AiInvoiceSchema = new Schema<IAiInvoice>(
  {
    invoiceNumber: { type: String, required: true, unique: true },
    currency: { type: String, enum: ["USD"], default: "USD" },
    type: {
      type: String,
      enum: ["recharge", "monthly_plan"],
      required: true,
    },
    planName: { type: String, required: true },
    description: { type: String, required: true },
    creditAmountUsd: { type: Number, default: 0, min: 0 },
    validityDays: { type: Number, default: 30, min: 1 },
    subtotalUsd: { type: Number, required: true, min: 0 },
    vatRate: { type: Number, required: true, default: 0.15, min: 0, max: 1 },
    vatAmountUsd: { type: Number, required: true, min: 0 },
    totalUsd: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["unpaid", "pending_verification", "paid", "cancelled"],
      default: "unpaid",
    },
    paymentMethod: {
      type: String,
      enum: ["", "card", "merchant"],
      default: "",
    },
    transactionId: { type: String, default: "" },
    paidAt: { type: Date, default: null },
    issuedAt: { type: Date, default: () => new Date() },
    dueDate: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    clientName: { type: String, default: "Trust One Hospital (Pvt.)" },
    clientAddress: {
      type: String,
      default: "Hospital Road, Maijdee, Noakhali",
    },
    clientPhone: { type: String, default: "01895-613801" },
    clientEmail: { type: String, default: "trustonehospitalpvt@gmail.com" },
    vendorName: { type: String, default: "AlpoSoft AI Solutions" },
    vendorBin: { type: String, default: "" },
    notes: { type: String, default: "" },
    // Guard against double-crediting if Mark Paid is clicked concurrently
    credited: { type: Boolean, default: false },
  },
  { timestamps: true }
);

AiInvoiceSchema.index({ createdAt: -1 });
AiInvoiceSchema.index({ status: 1 });

// Ensure Next.js dev HMR replaces any stale cached schema (e.g. legacy BDT fields or old payment enums)
const cachedInvoiceModel = mongoose.models.HospilAiInvoice;
const cachedPayEnum = (
  cachedInvoiceModel?.schema.path("paymentMethod") as
    | { enumValues?: string[] }
    | undefined
)?.enumValues;
if (
  cachedInvoiceModel &&
  (!cachedInvoiceModel.schema.path("subtotalUsd") ||
    cachedPayEnum?.includes("bkash") ||
    !cachedPayEnum?.includes("merchant"))
) {
  mongoose.deleteModel("HospilAiInvoice");
}

const AiInvoice: Model<IAiInvoice> =
  (mongoose.models.HospilAiInvoice as Model<IAiInvoice> | undefined) ||
  mongoose.model<IAiInvoice>("HospilAiInvoice", AiInvoiceSchema);

export default AiInvoice;
