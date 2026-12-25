import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAiConfig extends Document {
  key: string;
  dailyListDate: string;
  dailyListDay: string;
  dailyDoctorListText: string;
  customKnowledgeText: string;
  autoBookingEnabled: boolean;
  autoReplyEnabled: boolean;
  updatedAt: Date;
  createdAt: Date;
}

const AiConfigSchema = new Schema<IAiConfig>(
  {
    key: { type: String, required: true, unique: true, default: "primary" },
    dailyListDate: { type: String, default: "" },
    dailyListDay: { type: String, default: "" },
    dailyDoctorListText: { type: String, default: "" },
    customKnowledgeText: { type: String, default: "" },
    autoBookingEnabled: { type: Boolean, default: true },
    autoReplyEnabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const AiConfig: Model<IAiConfig> =
  (mongoose.models.HospilAiConfig as Model<IAiConfig> | undefined) ||
  mongoose.model<IAiConfig>("HospilAiConfig", AiConfigSchema);

export default AiConfig;
