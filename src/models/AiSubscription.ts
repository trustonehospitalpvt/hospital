import mongoose, { Schema, Document, Model } from "mongoose";

export type BillingMode = "balance" | "monthly" | "both";
export type SubscriptionStatus = "active" | "suspended";

export interface IAiSubscription extends Document {
  key: string;
  currency: "USD";
  enabled: boolean;
  status: SubscriptionStatus;
  billingMode: BillingMode;
  planName: string;
  balanceUsd: number;
  costPerReplyUsd: number;
  monthlyFeeUsd: number;
  vatRate: number;
  expiresAt: Date | null;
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
  createdAt: Date;
  updatedAt: Date;
}

const AiSubscriptionSchema = new Schema<IAiSubscription>(
  {
    key: { type: String, required: true, unique: true, default: "primary" },
    currency: { type: String, enum: ["USD"], default: "USD" },
    enabled: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },
    billingMode: {
      type: String,
      enum: ["balance", "monthly", "both"],
      default: "both",
    },
    planName: { type: String, default: "Pay-As-You-Go" },
    // Starts at $0.00 so AI cannot be used for free until recharged/paid
    balanceUsd: { type: Number, default: 0, min: 0 },
    costPerReplyUsd: { type: Number, default: 0.02, min: 0 },
    monthlyFeeUsd: { type: Number, default: 15, min: 10 },
    vatRate: { type: Number, default: 0.15, min: 0, max: 1 },
    expiresAt: { type: Date, default: null },
    lowBalanceThresholdUsd: { type: Number, default: 2, min: 0 },
    totalRepliesBilled: { type: Number, default: 0, min: 0 },
    totalSpentUsd: { type: Number, default: 0, min: 0 },
    clientName: { type: String, default: "Trust One Hospital (Pvt.)" },
    clientAddress: {
      type: String,
      default: "Hospital Road, Maijdee, Noakhali",
    },
    clientPhone: { type: String, default: "01895-613801" },
    clientEmail: { type: String, default: "trustonehospitalpvt@gmail.com" },
    vendorName: { type: String, default: "AlpoSoft AI Solutions" },
    vendorBin: { type: String, default: "" },
    paymentInstructions: {
      type: String,
      default:
        "Pay in USD via Card (Visa / Mastercard) or Merchant Account. Submit the Transaction ID / Reference after payment to activate your subscription. Minimum recharge is $10.00 USD.",
    },
    lowBalanceMessageBn: {
      type: String,
      default:
        "আপনার AI ব্যালেন্স শেষ হয়ে গেছে। AI চ্যাটবট ব্যবহার চালিয়ে যেতে অনুগ্রহ করে ন্যূনতম $10 USD রিচার্জ করুন। (জরুরি তথ্য ও সিরিয়ালের জন্য কল করুন: 01895-613801)",
    },
    lowBalanceMessageEn: {
      type: String,
      default:
        "Your balance is low. Please recharge (minimum $10.00 USD) to continue using AI Assistant. (For urgent info or serial booking, please call: 01895-613801)",
    },
  },
  { timestamps: true }
);

// Ensure Next.js dev HMR replaces any stale cached schema (e.g. legacy BDT fields)
if (
  mongoose.models.HospilAiSubscription &&
  !mongoose.models.HospilAiSubscription.schema.path("balanceUsd")
) {
  mongoose.deleteModel("HospilAiSubscription");
}

const AiSubscription: Model<IAiSubscription> =
  (mongoose.models.HospilAiSubscription as Model<IAiSubscription> | undefined) ||
  mongoose.model<IAiSubscription>("HospilAiSubscription", AiSubscriptionSchema);

export default AiSubscription;
