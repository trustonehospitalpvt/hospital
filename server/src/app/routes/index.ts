import { Router } from 'express';
import { HealthRoutes } from '../modules/Health/health.route';
import { AuthRoutes } from '../modules/Auth/auth.route';
import { DoctorRoutes } from '../modules/Doctor/doctor.route';
import { ServiceRoutes } from '../modules/Service/service.route';
import { AppointmentRoutes } from '../modules/Appointment/appointment.route';
import { BlogRoutes } from '../modules/Blog/blog.route';
import { ContactRoutes } from '../modules/Contact/contact.route';
import { NoticeRoutes } from '../modules/Notice/notice.route';
import { HeroSlideRoutes } from '../modules/HeroSlide/heroSlide.route';
import { DailyDoctorListRoutes } from '../modules/DailyDoctorList/dailyDoctorList.route';
import { AiConfigRoutes } from '../modules/AI/aiConfig.route';
import { ChatRoutes } from '../modules/AI/chat.route';
import { SocialRoutes } from '../modules/Social/social.route';
import { WebhookRoutes } from '../modules/Social/webhook.route';
import { UploadRoutes } from '../modules/Upload/upload.route';
import { PublicRoutes } from '../modules/Public/public.route';
import { SeedRoutes } from '../modules/Seed/seed.route';
import { SiteContentRoutes } from '../modules/SiteContent/siteContent.route';
import { SuperAdminRoutes } from '../modules/SuperAdmin/superAdmin.route';

const router = Router();

const moduleRoutes = [
  { path: '/health', route: HealthRoutes },
  { path: '/auth', route: AuthRoutes },
  { path: '/public', route: PublicRoutes },
  { path: '/site-content', route: SiteContentRoutes },
  { path: '/super-admin', route: SuperAdminRoutes },
  { path: '/doctors', route: DoctorRoutes },
  { path: '/services', route: ServiceRoutes },
  { path: '/appointments', route: AppointmentRoutes },
  { path: '/blog', route: BlogRoutes },
  { path: '/contact', route: ContactRoutes },
  { path: '/notices', route: NoticeRoutes },
  { path: '/hero-slides', route: HeroSlideRoutes },
  { path: '/daily-lists', route: DailyDoctorListRoutes },
  { path: '/ai-config', route: AiConfigRoutes },
  { path: '/chat', route: ChatRoutes },
  { path: '/social', route: SocialRoutes },
  { path: '/webhooks', route: WebhookRoutes },
  { path: '/upload', route: UploadRoutes },
  { path: '/seed', route: SeedRoutes },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
