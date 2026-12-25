import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISocialConnection extends Document {
  platform: "facebook" | "whatsapp";
  pageId: string;
  pageName: string;
  pageAccessToken: string;
  whatsappPhoneNumberId: string;
  webhookSubscribed: boolean;
  active: boolean;
  autoReplyEnabled: boolean;
  messagesReplied: number;
  lastWebhookAt?: Date;
  lastError?: string;
  connectedBy?: string;
  connectedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SocialConnectionSchema = new Schema<ISocialConnection>(
  {
    platform: {
      type: String,
      enum: ["facebook", "whatsapp"],
      required: true,
      index: true,
    },
    pageId: { type: String, default: "", trim: true },
    pageName: { type: String, default: "", trim: true },
    pageAccessToken: { type: String, default: "", trim: true },
    whatsappPhoneNumberId: { type: String, default: "", trim: true },
    webhookSubscribed: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    autoReplyEnabled: { type: Boolean, default: true },
    messagesReplied: { type: Number, default: 0 },
    lastWebhookAt: { type: Date },
    lastError: { type: String, default: "" },
    connectedBy: { type: String, default: "" },
    connectedAt: { type: Date },
  },
  { timestamps: true }
);

// Compound unique index allows multiple Facebook Pages (and one WhatsApp connection)
SocialConnectionSchema.index({ platform: 1, pageId: 1 }, { unique: true });

// Reset cached model if it still has the old single-field unique platform index definition
const existing = mongoose.models.HospilSocialConnection as
  | Model<ISocialConnection>
  | undefined;
if (existing && existing.schema.path("platform")?.options?.unique) {
  delete mongoose.models.HospilSocialConnection;
}

const SocialConnection: Model<ISocialConnection> =
  (mongoose.models.HospilSocialConnection as
    | Model<ISocialConnection>
    | undefined) ||
  mongoose.model<ISocialConnection>(
    "HospilSocialConnection",
    SocialConnectionSchema
  );

let legacyIndexChecked = false;

/**
 * Safely drops the legacy unique `platform_1` index if present in MongoDB
 * so multiple Facebook Pages can be stored side-by-side without E11000 errors.
 */
export async function ensureSocialMultiPageIndex(): Promise<void> {
  if (legacyIndexChecked) return;
  try {
    const indexes = await SocialConnection.collection.indexes();
    const legacy = indexes.find(
      (idx) => idx.name === "platform_1" && idx.unique
    );
    if (legacy) {
      await SocialConnection.collection.dropIndex("platform_1");
    }
    await SocialConnection.collection.createIndex(
      { platform: 1, pageId: 1 },
      { unique: true }
    );
    legacyIndexChecked = true;
  } catch {
    // Ignore if collection does not exist yet
  }
}

export default SocialConnection;
