export interface DoctorDTO {
  _id: string;
  sortOrder?: number;
  name: string;
  specialty: string;
  department: string;
  qualification: string;
  credentials?: string[];
  experienceYears: number;
  consultationFee: number;
  rating: number;
  bio: string;
  availability: string;
  chamberDays?: string;
  chamberTime?: string;
  scheduleNote?: string;
  hospitalName?: string;
  hospitalAddress?: string;
  phone: string;
  email: string;
  imageUrl: string;
  imagePublicId?: string;
  featured: boolean;
}

export interface ServiceDTO {
  _id: string;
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
}

export interface AppointmentDTO {
  _id: string;
  bookingCode: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  doctorId?: string;
  doctorName: string;
  department: string;
  appointmentDate: string;
  timeSlot: string;
  notes?: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  smsStatus?: "sent" | "failed" | "not_configured";
  smsMessage?: string;
  smsDetail?: string;
  smsSentAt?: string;
  createdAt?: string;
}

export interface BlogPostDTO {
  _id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  author: string;
  readTime: string;
  imageUrl: string;
  imagePublicId?: string;
  published: boolean;
  createdAt?: string;
}

export interface ContactMessageDTO {
  _id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: "unread" | "read";
  createdAt?: string;
}

export interface NoticeDTO {
  _id: string;
  textBn: string;
  textEn: string;
  link: string;
  startDate: string;
  endDate: string;
  priority: number;
  active: boolean;
  createdAt?: string;
}

export interface HeroSlideDTO {
  _id: string;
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
  imagePublicId?: string;
  sortOrder: number;
  active: boolean;
}

export interface DailyDoctorEntryDTO {
  doctorId: string;
  name: string;
  designation?: string;
  specialty: string;
  department: string;
  chamberStart: string;
  chamberEnd: string;
  imageUrl: string;
  phone: string;
  sortOrder: number;
}

export interface DailyDoctorListDTO {
  _id?: string;
  date: string;
  titleBn: string;
  titleEn: string;
  styleId: number;
  footerPhone: string;
  note: string;
  entries: DailyDoctorEntryDTO[];
  published: boolean;
  updatedAt?: string;
}
