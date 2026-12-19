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
      unique: true,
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

const SocialConnection: Model<ISocialConnection> =
  (mongoose.models.HospilSocialConnection as Model<ISocialConnection> | undefined) ||
  mongoose.model<ISocialConnection>(
    "HospilSocialConnection",
    SocialConnectionSchema
  );

export default SocialConnection;
