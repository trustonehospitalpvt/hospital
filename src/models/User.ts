import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: "super_admin" | "admin" | "staff";
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    phone: { type: String, trim: true },
    role: {
      type: String,
      enum: ["super_admin", "admin", "staff"],
      default: "admin",
    },
  },
  { timestamps: true }
);

const User: Model<IUser> =
  mongoose.models.HospilUser || mongoose.model<IUser>("HospilUser", UserSchema);

export default User;
