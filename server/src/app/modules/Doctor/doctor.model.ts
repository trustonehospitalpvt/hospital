import mongoose, { Schema, Document, Model } from "mongoose";

export interface IDoctor extends Document {
  slugKey?: string;
  deleted?: boolean;
  sortOrder: number;
  name: string;
  specialty: string;
  department: string;
  qualification: string;
  credentials: string[];
  experienceYears: number;
  consultationFee: number;
  rating: number;
  bio: string;
  availability: string;
  chamberDays: string;
  chamberTime: string;
  scheduleNote: string;
  hospitalName: string;
  hospitalAddress: string;
  phone: string;
  email: string;
  imageUrl: string;
  imagePublicId?: string;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const DoctorSchema = new Schema<IDoctor>(
  {
    slugKey: { type: String, trim: true, index: true },
    deleted: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 9999, index: true },
    name: { type: String, required: true, trim: true },
    specialty: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    qualification: { type: String, required: true, trim: true },
    credentials: { type: [String], default: [] },
    experienceYears: { type: Number, required: true, min: 0, default: 5 },
    consultationFee: { type: Number, required: true, min: 0, default: 0 },
    rating: { type: Number, min: 1, max: 5, default: 4.9 },
    bio: { type: String, required: true, trim: true },
    availability: { type: String, default: "প্রতিদিন (শুক্রবার ব্যতীত)" },
    chamberDays: { type: String, default: "" },
    chamberTime: { type: String, default: "" },
    scheduleNote: { type: String, default: "" },
    hospitalName: { type: String, default: "ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)" },
    hospitalAddress: {
      type: String,
      default:
        "হাসপাতাল রোড, (পুরাতন পাসপোর্ট অফিসের বিপরীত পাশে), মাইজদী, নোয়াখালী।",
    },
    phone: { type: String, default: "01895-613801" },
    email: { type: String, default: "trustonehospitalpvt@gmail.com" },
    imageUrl: { type: String, required: true },
    imagePublicId: { type: String, default: "" },
    featured: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const existingModel = mongoose.models.HospilDoctor as Model<IDoctor> | undefined;
if (
  existingModel &&
  (!existingModel.schema.path("sortOrder") ||
    !existingModel.schema.path("slugKey") ||
    !existingModel.schema.path("deleted"))
) {
  delete mongoose.models.HospilDoctor;
}

const Doctor: Model<IDoctor> =
  (mongoose.models.HospilDoctor as Model<IDoctor> | undefined) ||
  mongoose.model<IDoctor>("HospilDoctor", DoctorSchema);

export default Doctor;
