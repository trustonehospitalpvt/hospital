import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDailyDoctorEntry {
  doctorId: string;
  name: string;
  designation?: string;
  specialty: string;
  department: string;
  chamberStart: string; // HH:mm or custom display text
  chamberEnd: string;   // HH:mm or custom display text
  imageUrl: string;
  phone: string;
  sortOrder: number;
}

export interface IDailyDoctorList extends Document {
  date: string; // YYYY-MM-DD (unique per day)
  titleBn: string;
  titleEn: string;
  styleId: number; // 1..12 demo poster styles
  footerPhone: string;
  note: string;
  entries: IDailyDoctorEntry[];
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DailyDoctorEntrySchema = new Schema<IDailyDoctorEntry>(
  {
    doctorId: { type: String, default: "" },
    name: { type: String, required: true, trim: true },
    designation: { type: String, default: "", trim: true },
    specialty: { type: String, default: "", trim: true },
    department: { type: String, default: "", trim: true },
    chamberStart: { type: String, default: "14:00", trim: true },
    chamberEnd: { type: String, default: "20:00", trim: true },
    imageUrl: { type: String, default: "" },
    phone: { type: String, default: "01895-613801" },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: false }
);

const DailyDoctorListSchema = new Schema<IDailyDoctorList>(
  {
    date: { type: String, required: true, unique: true, trim: true, index: true },
    titleBn: {
      type: String,
      default: "যে সকল বিশেষজ্ঞ ডাক্তারগণ চেম্বার করবেন।",
      trim: true,
    },
    titleEn: {
      type: String,
      default: "Specialist Doctors Available for Chamber",
      trim: true,
    },
    styleId: { type: Number, min: 1, max: 12, default: 1 },
    footerPhone: { type: String, default: "+8801895613801", trim: true },
    note: { type: String, default: "", trim: true },
    entries: { type: [DailyDoctorEntrySchema], default: [] },
    published: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const DailyDoctorList: Model<IDailyDoctorList> =
  (mongoose.models.HospilDailyDoctorList as Model<IDailyDoctorList> | undefined) ||
  mongoose.model<IDailyDoctorList>("HospilDailyDoctorList", DailyDoctorListSchema);

export default DailyDoctorList;
