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
