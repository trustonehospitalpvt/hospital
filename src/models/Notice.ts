import mongoose, { Schema, Document, Model } from "mongoose";

export interface INotice extends Document {
  textBn: string;
  textEn: string;
  link: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  priority: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NoticeSchema = new Schema<INotice>(
  {
    textBn: { type: String, required: true, trim: true },
    textEn: { type: String, default: "", trim: true },
    link: { type: String, default: "", trim: true },
    startDate: { type: String, required: true, trim: true },
    endDate: { type: String, required: true, trim: true },
    priority: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Notice: Model<INotice> =
  (mongoose.models.HospilNotice as Model<INotice> | undefined) ||
  mongoose.model<INotice>("HospilNotice", NoticeSchema);

export default Notice;
