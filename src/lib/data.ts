import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { seedDatabase } from "@/lib/seed";
import Doctor from "@/models/Doctor";
import Service from "@/models/Service";
import BlogPost from "@/models/BlogPost";
import type { BlogPostDTO, DoctorDTO, ServiceDTO } from "@/types/hospil";

function serialize<T>(docs: unknown): T {
  return JSON.parse(JSON.stringify(docs)) as T;
}

function sortDoctors<T extends { _id: unknown; sortOrder?: number }>(
  list: T[]
): T[] {
  return [...list].sort((a, b) => {
    const orderA = typeof a.sortOrder === "number" ? a.sortOrder : 9999;
    const orderB = typeof b.sortOrder === "number" ? b.sortOrder : 9999;
    if (orderA !== orderB) return orderA - orderB;
    return String(a._id).localeCompare(String(b._id));
  });
}

export async function getPublicHomeData(): Promise<{
  doctors: DoctorDTO[];
  services: ServiceDTO[];
  posts: BlogPostDTO[];
}> {
  await connectDB();
  let [doctors, services, posts] = await Promise.all([
    Doctor.find({ deleted: { $ne: true } }).lean(),
    Service.find().sort({ featured: -1, createdAt: -1 }).lean(),
    BlogPost.find({ published: true }).sort({ createdAt: -1 }).lean(),
  ]);

  if (doctors.length === 0 && services.length === 0) {
    await seedDatabase();
    [doctors, services, posts] = await Promise.all([
      Doctor.find({ deleted: { $ne: true } }).lean(),
      Service.find().sort({ featured: -1, createdAt: -1 }).lean(),
      BlogPost.find({ published: true }).sort({ createdAt: -1 }).lean(),
    ]);
  }

  return {
    doctors: serialize<DoctorDTO[]>(sortDoctors(doctors)),
    services: serialize<ServiceDTO[]>(services),
    posts: serialize<BlogPostDTO[]>(posts),
  };
}

export async function getDoctors(): Promise<DoctorDTO[]> {
  await connectDB();
  let doctors = await Doctor.find({ deleted: { $ne: true } }).lean();

  if (doctors.length === 0) {
    await seedDatabase({ doctorsOnly: true });
    doctors = await Doctor.find({ deleted: { $ne: true } }).lean();
  }

  return serialize<DoctorDTO[]>(sortDoctors(doctors));
}

export async function getDoctorById(id: string): Promise<DoctorDTO | null> {
  const decoded = decodeURIComponent(id);
  await connectDB();

  const query = mongoose.Types.ObjectId.isValid(decoded)
    ? { _id: decoded, deleted: { $ne: true } }
    : { slugKey: decoded, deleted: { $ne: true } };

  const doctor = await Doctor.findOne(query).lean();
  if (!doctor) {
    return null;
  }
  return serialize<DoctorDTO>(doctor);
}

export async function getServices(): Promise<ServiceDTO[]> {
  const { services } = await getPublicHomeData();
  return services;
}

export async function getBlogPosts(): Promise<BlogPostDTO[]> {
  const { posts } = await getPublicHomeData();
  return posts;
}
