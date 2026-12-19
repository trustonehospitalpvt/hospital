import mongoose, { Schema, Document, Model } from "mongoose";
import type { ChatContext } from "@/lib/chatbot";
import type { ChatHistoryTurn } from "@/lib/gemini";

export interface ISocialSession extends Document {
  sessionKey: string; // `${platform}:${senderId}`
  platform: "facebook" | "whatsapp";
  senderId: string;
  context: ChatContext;
  history: ChatHistoryTurn[];
  lastMessageAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SocialSessionSchema = new Schema<ISocialSession>(
  {
    sessionKey: { type: String, required: true, unique: true, index: true },
    platform: {
      type: String,
      enum: ["facebook", "whatsapp"],
      required: true,
    },
    senderId: { type: String, required: true, trim: true },
    context: { type: Schema.Types.Mixed, default: {} },
    history: {
      type: [
        {
          _id: false,
          role: { type: String, enum: ["user", "assistant"], required: true },
          text: { type: String, required: true },
        },
      ],
      default: [],
    },
    lastMessageAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const SocialSession: Model<ISocialSession> =
  (mongoose.models.HospilSocialSession as Model<ISocialSession> | undefined) ||
  mongoose.model<ISocialSession>("HospilSocialSession", SocialSessionSchema);

export default SocialSession;
