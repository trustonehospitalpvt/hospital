import mongoose, { Schema, Document, Model } from "mongoose";

export interface IHeroSlide extends Document {
  eyebrowBn: string;
  eyebrowEn: string;
  titleLine1Bn: string;
  titleLine1En: string;
  titleLine2Bn: string;
  titleLine2En: string;
  subtitleBn: string;
  subtitleEn: string;
  visitingHoursBn: string;
  visitingHoursEn: string;
  ctaLabelBn: string;
  ctaLabelEn: string;
  ctaHref: string;
  imageUrl: string;
  imagePublicId: string;
  sortOrder: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const HeroSlideSchema = new Schema<IHeroSlide>(
  {
    eyebrowBn: { type: String, default: "", trim: true },
    eyebrowEn: { type: String, default: "", trim: true },
    titleLine1Bn: { type: String, required: true, trim: true },
    titleLine1En: { type: String, default: "", trim: true },
    titleLine2Bn: { type: String, default: "", trim: true },
    titleLine2En: { type: String, default: "", trim: true },
    subtitleBn: { type: String, default: "", trim: true },
    subtitleEn: { type: String, default: "", trim: true },
    visitingHoursBn: { type: String, default: "", trim: true },
    visitingHoursEn: { type: String, default: "", trim: true },
    ctaLabelBn: { type: String, default: "ডাক্তার খুঁজুন", trim: true },
    ctaLabelEn: { type: String, default: "Find a Doctor", trim: true },
    ctaHref: { type: String, default: "/doctors", trim: true },
    imageUrl: { type: String, required: true, trim: true },
    imagePublicId: { type: String, default: "", trim: true },
    sortOrder: { type: Number, default: 1, index: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const HeroSlide: Model<IHeroSlide> =
  (mongoose.models.HospilHeroSlide as Model<IHeroSlide> | undefined) ||
  mongoose.model<IHeroSlide>("HospilHeroSlide", HeroSlideSchema);

export default HeroSlide;
