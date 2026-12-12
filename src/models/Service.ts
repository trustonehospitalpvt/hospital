import mongoose, { Schema, Document, Model } from "mongoose";

export interface IService extends Document {
  title: string;
  slug: string;
  department: string;
  shortDescription: string;
  description: string;
  icon: string;
  priceRange: string;
  features: string[];
  imageUrl: string;
  imagePublicId?: string;
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ServiceSchema = new Schema<IService>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    department: { type: String, required: true, trim: true },
    shortDescription: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    icon: { type: String, default: "Stethoscope" },
    priceRange: { type: String, default: "$60 - $250" },
    features: { type: [String], default: [] },
    imageUrl: { type: String, required: true },
    imagePublicId: { type: String, default: "" },
    featured: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Service: Model<IService> =
  mongoose.models.HospilService ||
  mongoose.model<IService>("HospilService", ServiceSchema);

export default Service;
