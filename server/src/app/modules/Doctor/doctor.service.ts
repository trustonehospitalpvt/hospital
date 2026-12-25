import mongoose from 'mongoose';
import { connectDB } from '../../config/database.config';
import { seedDatabase } from '../../DB/seed';
import Doctor from './doctor.model';
import Service from '../Service/service.model';
import BlogPost from '../Blog/blog.model';
import Notice from '../Notice/notice.model';
import HeroSlide from '../HeroSlide/heroSlide.model';
import DailyDoctorList from '../DailyDoctorList/dailyDoctorList.model';
import { getDhakaTodayIso } from '../../utils/date-utils';
import type {
  BlogPostDTO,
  DailyDoctorListDTO,
  DoctorDTO,
  HeroSlideDTO,
  NoticeDTO,
  ServiceDTO,
} from '../../types/hospil';

function serialize<T>(docs: unknown): T {
  return JSON.parse(JSON.stringify(docs)) as T;
}

export function sortDoctors<T extends { _id: unknown; sortOrder?: number }>(
  list: T[]
): T[] {
  return [...list].sort((a, b) => {
    const orderA = typeof a.sortOrder === 'number' ? a.sortOrder : 9999;
    const orderB = typeof b.sortOrder === 'number' ? b.sortOrder : 9999;
    if (orderA !== orderB) return orderA - orderB;
    return String(a._id).localeCompare(String(b._id));
  });
}

export async function getPublicHomeData(): Promise<{
  doctors: DoctorDTO[];
  services: ServiceDTO[];
  posts: BlogPostDTO[];
  slides: HeroSlideDTO[];
}> {
  await connectDB();
  let [doctors, services, posts, slides] = await Promise.all([
    Doctor.find({ deleted: { $ne: true } }).lean(),
    Service.find().sort({ featured: -1, createdAt: -1 }).lean(),
    BlogPost.find({ published: true }).sort({ createdAt: -1 }).lean(),
    HeroSlide.find({ active: true }).sort({ sortOrder: 1, createdAt: 1 }).lean(),
  ]);

  if (doctors.length === 0 && services.length === 0) {
    await seedDatabase();
    [doctors, services, posts, slides] = await Promise.all([
      Doctor.find({ deleted: { $ne: true } }).lean(),
      Service.find().sort({ featured: -1, createdAt: -1 }).lean(),
      BlogPost.find({ published: true }).sort({ createdAt: -1 }).lean(),
      HeroSlide.find({ active: true }).sort({ sortOrder: 1, createdAt: 1 }).lean(),
    ]);
  }

  return {
    doctors: serialize<DoctorDTO[]>(sortDoctors(doctors)),
    services: serialize<ServiceDTO[]>(services),
    posts: serialize<BlogPostDTO[]>(posts),
    slides: serialize<HeroSlideDTO[]>(slides),
  };
}

export async function getActiveNotices(): Promise<NoticeDTO[]> {
  await connectDB();
  const today = getDhakaTodayIso();
  const notices = await Notice.find({
    active: true,
    startDate: { $lte: today },
    endDate: { $gte: today },
  })
    .sort({ priority: -1, startDate: -1, createdAt: -1 })
    .lean();
  return serialize<NoticeDTO[]>(notices);
}

export async function getActiveHeroSlides(): Promise<HeroSlideDTO[]> {
  await connectDB();
  const slides = await HeroSlide.find({ active: true })
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();
  return serialize<HeroSlideDTO[]>(slides);
}

export async function getDailyDoctorListByDate(
  date: string
): Promise<DailyDoctorListDTO | null> {
  await connectDB();
  const list = await DailyDoctorList.findOne({ date, published: true }).lean();
  return list ? serialize<DailyDoctorListDTO>(list) : null;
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
