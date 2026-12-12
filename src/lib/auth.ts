import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/mongodb";
import User, { IUser } from "@/models/User";

const ACCESS_SECRET =
  process.env.JWT_ACCESS_SECRET || "hospil_default_access_secret";
const REFRESH_SECRET =
  process.env.JWT_REFRESH_SECRET || "hospil_default_refresh_secret";
const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 12);

export const AUTH_COOKIE_NAME = "hospil_access_token";
export const REFRESH_COOKIE_NAME = "hospil_refresh_token";

export interface TokenPayload {
  userId: string;
  email: string;
  name: string;
  role: "super_admin" | "admin" | "staff";
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(
  plain: string,
  hashed: string
): Promise<boolean> {
  return bcrypt.compare(plain, hashed);
}

export function signAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: "1d" });
}

export function signRefreshToken(payload: TokenPayload): string {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: "7d" });
}

export function verifyAccessToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, ACCESS_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<TokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAccessToken(token);
}

export async function ensureSuperAdmin(): Promise<IUser | null> {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "Hospil Super Admin";
  const phone = process.env.ADMIN_PHONE || "+8801700000000";

  if (!email || !password) return null;

  await connectDB();
  let admin = await User.findOne({ email: email.toLowerCase() });

  if (!admin) {
    const hashedPassword = await hashPassword(password);
    admin = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone,
      role: "super_admin",
    });
  }

  return admin;
}
