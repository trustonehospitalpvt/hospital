import { connectDB } from "../config/database.config";
import { ensureSuperAdmin } from "./seedAdmin";
import { uploadUrlToCloudinary } from "../utils/cloudinary";
import Doctor from "../modules/Doctor/doctor.model";
import Service from "../modules/Service/service.model";
import BlogPost from "../modules/Blog/blog.model";
import Appointment from "../modules/Appointment/appointment.model";

async function hostImage(
  sourceUrl: string,
  folder: string,
  publicId: string
): Promise<{ url: string; publicId: string }> {
  try {
    const uploaded = await uploadUrlToCloudinary(sourceUrl, folder, publicId);
    return { url: uploaded.url, publicId: uploaded.publicId };
  } catch (err) {
    console.warn(`Cloudinary seed upload fallback for ${publicId}:`, err);
    return { url: sourceUrl, publicId: "" };
  }
}

export const HOSPITAL_INFO = {
  name: "ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)",
  englishName: "Trust One Hospital (Pvt.)",
  address:
    "হাসপাতাল রোড, (পুরাতন পাসপোর্ট অফিসের বিপরীত পাশে), মাইজদী, নোয়াখালী।",
  hotline: "01895-613801",
  website: "https://trustonehospitalpvt.com/",
  email: "trustonehospitalpvt@gmail.com",
};

export const DEFAULT_DOCTORS = [

  {
    key: "dr-mohammad-mahbubur-rahman",
    name: "ডাঃ মোহাম্মদ মাহবুবুর রহমান",
    specialty: "বার্ন, প্লাস্টিক ও রিকনস্ট্রাকটিভ সার্জন; সার্জারি বিশেষজ্ঞ",
    department: "Burn & Plastic Surgery",
    qualification:
      "এমবিবিএস, বিসিএস (স্বাস্থ্য), এফসিপিএস (সার্জারি), এমএস (প্লাস্টিক সার্জারি)",
    credentials: [
      "এমবিবিএস",
      "বিসিএস (স্বাস্থ্য)",
      "এফসিপিএস (সার্জারি)",
      "এমএস (প্লাস্টিক সার্জারি)",
      "সহকারী অধ্যাপক ও বিভাগীয় প্রধান (প্লাস্টিক সার্জারি), নোয়াখালী মেডিকেল কলেজ ও হাসপাতাল, নোয়াখালী",
    ],
    experienceYears: 14,
    consultationFee: 0,
    rating: 5.0,
    bio: "বার্ন, প্লাস্টিক ও রিকনস্ট্রাকটিভ সার্জারি বিশেষজ্ঞ এবং নোয়াখালী মেডিকেল কলেজ ও হাসপাতালের প্লাস্টিক সার্জারি বিভাগের সহকারী অধ্যাপক ও বিভাগীয় প্রধান।",
    chamberDays: "প্রতিদিন",
    chamberTime: "দুপুর ২টা–রাত ৮টা",
    scheduleNote: "",
    availability: "প্রতিদিন · দুপুর ২টা–রাত ৮টা",
    phone: "01895-61380",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1638202993928-7267aad84c31?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },


  {
    key: "dr-mohammad-abdur-rahman",
    name: "ডাঃ মোহাম্মদ আবদুর রহমান",
    specialty: "অর্থোপেডিক্স বিশেষজ্ঞ সার্জন",
    department: "Orthopedics",
    qualification:
      "এমবিবিএস (ঢাকা মেডিকেল কলেজ), বিসিএস (স্বাস্থ্য), ডি-অর্থো (নিটোর)",
    credentials: [
      "এমবিবিএস (ঢাকা মেডিকেল কলেজ)",
      "বিসিএস (স্বাস্থ্য)",
      "ডি-অর্থো (নিটোর), পঙ্গু হাসপাতাল",
      "লেকচারার, নোয়াখালী মেডিকেল কলেজ হাসপাতাল",
    ],
    experienceYears: 10,
    consultationFee: 0,
    rating: 4.9,
    bio: "হাড়, জয়েন্ট ও ট্রমা অর্থোপেডিক্স বিশেষজ্ঞ সার্জন; পঙ্গু হাসপাতাল (নিটোর) থেকে ডি-অর্থো এবং নোয়াখালী মেডিকেল কলেজ হাসপাতালের লেকচারার।",
    chamberDays: "শনিবার, রবিবার, সোমবার ও মঙ্গলবার",
    chamberTime: "দুপুর ১টা–সন্ধ্যা ৭টা",
    scheduleNote: "",
    availability: "শনি, রবি, সোম ও মঙ্গলবার · দুপুর ১টা–সন্ধ্যা ৭টা",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    key: "dr-emran-hossain-sohel",
    name: "ডাঃ এমরান হোসেন (সোহেল)",
    specialty: "মেডিসিন ও বক্ষব্যাধি বিশেষজ্ঞ",
    department: "Medicine & Chest",
    qualification:
      "এমবিবিএস (সিএমসি), বিসিএস (স্বাস্থ্য), এমডি (বক্ষব্যাধি), এমএসসিপি (আমেরিকা)",
    credentials: [
      "এমবিবিএস (সিএমসি)",
      "বিসিএস (স্বাস্থ্য)",
      "এমডি (বক্ষব্যাধি)",
      "এমএসসিপি (আমেরিকা)",
      "সিসিডি (ডায়াবেটিস), বারডেম",
      "এক্স-রেসিডেন্ট, জাতীয় বক্ষব্যাধি ইনস্টিটিউট ও হাসপাতাল, মহাখালী, ঢাকা",
      "নোয়াখালী মেডিকেল কলেজ, নোয়াখালী",
    ],
    experienceYears: 11,
    consultationFee: 0,
    rating: 4.9,
    bio: "মেডিসিন, বক্ষব্যাধি ও ডায়াবেটিস বিশেষজ্ঞ; জাতীয় বক্ষব্যাধি ইনস্টিটিউটের এক্স-রেসিডেন্ট এবং নোয়াখালী মেডিকেল কলেজের চিকিৎসক।",
    chamberDays: "শনিবার, রবিবার, বুধবার ও বৃহস্পতিবার",
    chamberTime: "দুপুর ২টা–সন্ধ্যা ৬টা",
    scheduleNote:
      "একটি কার্ডে শনি, রবি, বুধ ও বৃহস্পতিবার এবং অন্য কার্ডে মঙ্গলবারও উল্লেখ আছে; মঙ্গলবারের জন্য নিশ্চিত হয়ে নিন।",
    availability: "শনি, রবি, বুধ ও বৃহস্পতিবার · দুপুর ২টা–সন্ধ্যা ৬টা",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1622902046580-2b47f47f5471?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    key: "dr-farzana-sayma-omi",
    name: "ডাঃ ফারজানা সায়মা (অমি)",
    specialty: "গাইনী, বন্ধ্যাত্ব ও স্ত্রীরোগ বিশেষজ্ঞ",
    department: "Gynecology & Obstetrics",
    qualification:
      "এমবিবিএস (ডিইউ), বিসিএস (স্বাস্থ্য), ডিজিও (গাইনী অ্যান্ড অবস), এমসিপিএস",
    credentials: [
      "এমবিবিএস (ডিইউ)",
      "বিসিএস (স্বাস্থ্য)",
      "ডিজিও (গাইনী অ্যান্ড অবস), বাংলাদেশ মেডিকেল বিশ্ববিদ্যালয়, ঢাকা",
      "এমসিপিএস (গাইনী অ্যান্ড অবস)",
      "গাইনী বিশেষজ্ঞ, ২৫০ শয্যা জেনারেল হাসপাতাল, নোয়াখালী",
      "ডিএমইউ আল্ট্রাসনোগ্রাফি; টিভিএস প্রশিক্ষণ",
    ],
    experienceYears: 10,
    consultationFee: 0,
    rating: 5.0,
    bio: "গাইনী, বন্ধ্যাত্ব ও স্ত্রীরোগ বিশেষজ্ঞ এবং ২৫০ শয্যা জেনারেল হাসপাতাল, নোয়াখালীর কনসালটেন্ট; ডিএমইউ আল্ট্রাসনোগ্রাফি ও টিভিএস প্রশিক্ষণপ্রাপ্ত।",
    chamberDays: "প্রতিদিন (শুক্রবার ব্যতীত)",
    chamberTime: "বিকাল ৪টা–রাত ৮টা",
    scheduleNote: "",
    availability: "প্রতিদিন (শুক্রবার ব্যতীত) · বিকাল ৪টা–রাত ৮টা",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    key: "dr-md-abu-omor-khaiyam",
    name: "ডাঃ মোঃ আবু ওমর খৈয়াম",
    specialty: "মেডিসিন ও কার্ডিওলজি বিশেষজ্ঞ; কনসালটেন্ট কার্ডিওলজিস্ট",
    department: "Cardiology",
    qualification:
      "এমবিবিএস (সিইউ), এমডি (কার্ডিওলজি), সিসিডি ও ইডিসি (বারডেম), এমএসিপি (আমেরিকা)",
    credentials: [
      "এমবিবিএস (সিইউ)",
      "এমডি (কার্ডিওলজি)",
      "সিসিডি ও ইডিসি (বারডেম)",
      "এমএসিপি (আমেরিকা)",
      "ইকোকার্ডিওগ্রাফিতে প্রশিক্ষণ",
      "ঢাকা মেডিকেল কলেজ ও হাসপাতাল, ঢাকা",
    ],
    experienceYears: 12,
    consultationFee: 0,
    rating: 4.9,
    bio: "মেডিসিন ও হৃদরোগ বিশেষজ্ঞ কনসালটেন্ট কার্ডিওলজিস্ট; ইকোকার্ডিওগ্রাফি ও বারডেম ডায়াবেটিস প্রশিক্ষণপ্রাপ্ত, ঢাকা মেডিকেল কলেজ ও হাসপাতাল।",
    chamberDays: "প্রতিদিন (শুক্রবার ব্যতীত)",
    chamberTime: "দুপুর ২টা–রাত ৮টা",
    scheduleNote: "",
    availability: "প্রতিদিন (শুক্রবার ব্যতীত) · দুপুর ২টা–রাত ৮টা",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1612531386530-97286d97c2d2?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },


  {
    key: "dr-md-yusuf-ahmed-emon",
    name: "ডাঃ মোঃ ইউসুফ আহমেদ ইমন",
    specialty: "নিউরো-মেডিসিন চিকিৎসক ও সার্জন",
    department: "Neuro-Medicine & Surgery",
    qualification:
      "এমবিবিএস (আরইউ), বিসিএস (স্বাস্থ্য), এফসিপিএস (ফাইনাল পার্ট—নিউরোসার্জারি)",
    credentials: [
      "এমবিবিএস (আরইউ)",
      "বিসিএস (স্বাস্থ্য)",
      "এফসিপিএস (ফাইনাল পার্ট—নিউরোসার্জারি)",
      "পিজিটি (জেনারেল সার্জারি)",
      "সিএমইউ (আল্ট্রাসনোগ্রাফি)",
      "মেডিকেল অফিসার, উপজেলা স্বাস্থ্য কমপ্লেক্স, লালমাই, কুমিল্লা",
    ],
    experienceYears: 8,
    consultationFee: 0,
    rating: 4.9,
    bio: "নিউরো-মেডিসিন ও নিউরোসার্জারি চিকিৎসক; জেনারেল সার্জারি ও আল্ট্রাসনোগ্রাফিতে উচ্চতর প্রশিক্ষণপ্রাপ্ত। বর্তমানে লালমাই, কুমিল্লা উপজেলা স্বাস্থ্য কমপ্লেক্সে মেডিকেল অফিসার হিসেবে কর্মরত।",
    chamberDays: "প্রতি রবি, সোম, মঙ্গল ও বুধবার",
    chamberTime: "দুপুর ৩টা–রাত ৮টা",
    scheduleNote: "",
    availability: "প্রতি রবি, সোম, মঙ্গল ও বুধবার · দুপুর ৩টা–রাত ৮টা",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    key: "dr-mizanur-rahman",
    name: "ডাঃ মিজানুর রহমান",
    specialty: "নবজাতক, শিশু ও কিশোররোগ বিশেষজ্ঞ",
    department: "Pediatrics & Neonatology",
    qualification: "এমবিবিএস, এমডি (শিশু), বিসিএস (স্বাস্থ্য)",
    credentials: [
      "এমবিবিএস",
      "এমডি (শিশু)",
      "বিসিএস (স্বাস্থ্য)",
      "সিনিয়র লেকচারার, ম্যাটস, নোয়াখালী",
    ],
    experienceYears: 10,
    consultationFee: 0,
    rating: 4.9,
    bio: "নবজাতক, শিশু ও কিশোররোগ বিশেষজ্ঞ এবং ম্যাটস, নোয়াখালীর সিনিয়র লেকচারার। শিশু স্বাস্থ্য, পুষ্টি ও আধুনিক চিকিৎসায় অভিজ্ঞ।",
    chamberDays: "প্রতি মঙ্গল ও বৃহস্পতিবার",
    chamberTime: "দুপুর ২টা–রাত ৮টা",
    scheduleNote: "",
    availability: "প্রতি মঙ্গল ও বৃহস্পতিবার · দুপুর ২টা–রাত ৮টা",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    key: "dr-ahm-ataul-gani",
    name: "ডাঃ এ এইচ এম আতাউল গণি",
    specialty: "নবজাতক ও শিশুরোগ বিশেষজ্ঞ",
    department: "Pediatrics & Neonatology",
    qualification: "এমবিবিএস, বিসিএস (স্বাস্থ্য), এমডি (শিশু)",
    credentials: [
      "এমবিবিএস",
      "বিসিএস (স্বাস্থ্য)",
      "এমডি (শিশু)",
      "ঢাকা মেডিকেল কলেজ হাসপাতাল, ঢাকা",
      "নবজাতক ও শিশু আইসিইউতে অভিজ্ঞ",
      "সহকারী অধ্যাপক (শিশু), নোয়াখালী মেডিকেল কলেজ, নোয়াখালী",
    ],
    experienceYears: 12,
    consultationFee: 0,
    rating: 4.9,
    bio: "নোয়াখালী মেডিকেল কলেজের শিশু বিভাগের সহকারী অধ্যাপক এবং নবজাতক ও শিশু আইসিইউ (NICU/PICU) চিকিৎসায় বিশেষভাবে অভিজ্ঞ।",
    chamberDays: "প্রতিদিন (শুক্রবার ব্যতীত)",
    chamberTime: "দুপুর ২টা–বিকাল ৪টা",
    scheduleNote:
      "একটি কার্ডে দুপুর ২টা–রাত ৮টা উল্লেখ আছে; আসার আগে হাসপাতাল থেকে সময় নিশ্চিত করে নেবেন।",
    availability: "প্রতিদিন (শুক্রবার ব্যতীত) · দুপুর ২টা–বিকাল ৪টা",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=800&q=80",
    featured: true,
  },
  {
    key: "dr-rajib-ahmed-chowdhury",
    name: "ডাঃ রাজীব আহমেদ চৌধুরী",
    specialty: "নবজাতক ও শিশুরোগ বিশেষজ্ঞ সার্জন",
    department: "Pediatric Surgery",
    qualification: "এমবিবিএস, বিসিএস (স্বাস্থ্য), এমএস (শিশু সার্জারি)",
    credentials: [
      "এমবিবিএস",
      "বিসিএস (স্বাস্থ্য)",
      "এমএস (শিশু সার্জারি)",
      "রেজিস্ট্রার, সার্জারি বিভাগ, ২৫০ শয্যা জেনারেল হাসপাতাল, নোয়াখালী",
    ],
    experienceYears: 9,
    consultationFee: 0,
    rating: 4.9,
    bio: "নবজাতক ও শিশু সার্জারি বিশেষজ্ঞ এবং ২৫০ শয্যা জেনারেল হাসপাতাল, নোয়াখালীর সার্জারি বিভাগের রেজিস্ট্রার।",
    chamberDays: "প্রতিদিন (শুক্রবার ব্যতীত)",
    chamberTime: "দুপুর ২টা–বিকাল ৪টা",
    scheduleNote: "",
    availability: "প্রতিদিন (শুক্রবার ব্যতীত) · দুপুর ২টা–বিকাল ৪টা",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    key: "dr-md-samir-hossain-soikot",
    name: "ডাঃ মোঃ সামির হোসাইন (সৈকত)",
    specialty: "নাক, কান ও গলা বিশেষজ্ঞ সার্জন",
    department: "ENT",
    qualification: "এমবিবিএস (ঢাকা), ডিএলও (ইএনটি), এফসিপিএস (ফাইনাল), ইএনটি",
    credentials: [
      "এমবিবিএস (ঢাকা)",
      "ডিএলও (ইএনটি)",
      "এফসিপিএস (ফাইনাল), ইএনটি",
      "ঢাকা মেডিকেল কলেজ হাসপাতাল, ঢাকা",
    ],
    experienceYears: 8,
    consultationFee: 0,
    rating: 4.8,
    bio: "নাক, কান ও গলা (ENT) রোগ ও সার্জারি বিশেষজ্ঞ, ঢাকা মেডিকেল কলেজ হাসপাতাল, ঢাকা।",
    chamberDays: "কার্ডে উল্লেখ নেই (হাসপাতাল থেকে নিশ্চিত করুন)",
    chamberTime: "কার্ডে উল্লেখ নেই (হাসপাতাল থেকে নিশ্চিত করুন)",
    scheduleNote:
      "চেম্বারের দিন ও সময় প্রদত্ত কার্ডের টেক্সটে পাওয়া যায়নি; অ্যাপয়েন্টমেন্টের আগে 01895-613801 নম্বরে যোগাযোগ করে নিশ্চিত হয়ে নিন।",
    availability: "সময়সূচীর জন্য কল করুন (01895-613801)",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1618498082410-b4aa22193b38?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    key: "dr-tuhin-sarwar",
    name: "ডাঃ তুহিন সারওয়ার",
    specialty: "ইউরোলজি চিকিৎসক",
    department: "Urology",
    qualification: "এমবিবিএস (সিইউ), এফসিপিএস (ইউরোলজি), এফপিপিজিটি (সার্জারি)",
    credentials: [
      "এমবিবিএস (সিইউ)",
      "এফসিপিএস (ইউরোলজি)",
      "এফপিপিজিটি (সার্জারি)",
      "২৫০ শয্যা জেনারেল হাসপাতাল, নোয়াখালী",
    ],
    experienceYears: 9,
    consultationFee: 0,
    rating: 4.9,
    bio: "কিডনি, মূত্রনালী ও প্রোস্টেট রোগসহ ইউরোলজি ও সার্জারি চিকিৎসায় অভিজ্ঞ, ২৫০ শয্যা জেনারেল হাসপাতাল, নোয়াখালী।",
    chamberDays: "প্রতিদিন (শুক্রবার ব্যতীত)",
    chamberTime: "দুপুর ২টা–রাত ৮টা",
    scheduleNote: "",
    availability: "প্রতিদিন (শুক্রবার ব্যতীত) · দুপুর ২টা–রাত ৮টা",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1637059824899-a441006a6875?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },

  {
    key: "dr-md-motiur-rahman",
    name: "ডাঃ মোঃ মতিউর রহমান",
    specialty: "মেডিসিন ও বক্ষব্যাধি বিশেষজ্ঞ",
    department: "Medicine & Chest",
    qualification:
      "এমবিবিএস (সিইউ), বিসিএস (স্বাস্থ্য), পিজিটি (মেডিসিন), এমডি (বক্ষব্যাধি)—রেসিডেন্ট",
    credentials: [
      "এমবিবিএস (সিইউ)",
      "বিসিএস (স্বাস্থ্য)",
      "পিজিটি (মেডিসিন)",
      "এমডি (বক্ষব্যাধি)—রেসিডেন্ট, বাংলাদেশ মেডিকেল বিশ্ববিদ্যালয়, ঢাকা",
      "রিউমাটোলজি, গ্যাস্ট্রোএন্টারোলজি ও নিউরোমেডিসিনে উচ্চতর প্রশিক্ষণ",
    ],
    experienceYears: 9,
    consultationFee: 0,
    rating: 4.8,
    bio: "মেডিসিন ও বক্ষব্যাধি বিশেষজ্ঞ; রিউমাটোলজি, গ্যাস্ট্রোএন্টারোলজি ও নিউরোমেডিসিনে উচ্চতর প্রশিক্ষণপ্রাপ্ত।",
    chamberDays: "প্রতিদিন (শুক্রবার নিশ্চিতকরণ সাপেক্ষে)",
    chamberTime: "দুপুর ২টা–রাত ৮টা",
    scheduleNote:
      "কার্ডে শুক্রবার-সংক্রান্ত তথ্য স্পষ্ট নয়; শুক্রবারে আসার আগে হাসপাতাল থেকে নিশ্চিত হয়ে নিন।",
    availability: "প্রতিদিন · দুপুর ২টা–রাত ৮টা",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1550831107-1553da8c8464?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },

  {
    key: "dr-md-wali-uddin-masud",
    name: "ডাঃ মোঃ ওয়ালী উদ্দিন মাসুদ",
    specialty: "চর্ম ও যৌনরোগ বিশেষজ্ঞ",
    department: "Dermatology & Venereology",
    qualification:
      "এমবিবিএস (সিওমেক), বিসিএস (স্বাস্থ্য), ডিডিভি, এফসিপিএস (ডার্মাটোলজি), এফপিএমএসিপি (আমেরিকা)",
    credentials: [
      "এমবিবিএস (সিওমেক)",
      "বিসিএস (স্বাস্থ্য)",
      "ডিডিভি (চর্ম ও যৌন), বাংলাদেশ মেডিকেল বিশ্ববিদ্যালয়, ঢাকা",
      "এফসিপিএস (ডার্মাটোলজি)",
      "এফপিএমএসিপি (আমেরিকা)",
      "সদস্য: EADV ও ISD",
      "ফেলোশিপ: এসথেটিক ডার্মাটোলজি, লেজার, ডার্মাটোসার্জারি ও হেয়ার ট্রান্সপ্লান্ট সার্জারি",
      "অ্যাডভান্সড ট্রেনিং: সেক্সুয়াল মেডিসিন (SASSM)",
    ],
    experienceYears: 11,
    consultationFee: 0,
    rating: 4.9,
    bio: "চর্ম, অ্যালার্জি, যৌনরোগ, লেজার, এসথেটিক ডার্মাটোলজি ও হেয়ার ট্রান্সপ্লান্ট সার্জারি বিশেষজ্ঞ।",
    chamberDays: "শনিবার থেকে বুধবার",
    chamberTime: "দুপুর ১টা–বিকাল ৩টা",
    scheduleNote:
      "এই চিকিৎসকের সিরিয়াল ও অ্যাপয়েন্টমেন্ট যোগাযোগ নম্বর আলাদা: 01770-033500।",
    availability: "শনিবার থেকে বুধবার · দুপুর ১টা–বিকাল ৩টা",
    phone: "01770-033500",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    key: "dr-mohammad-raihan",
    name: "ডাঃ মোহাম্মদ রায়হান",
    specialty:
      "মেডিসিন, হৃদরোগ, বক্ষব্যাধি, গ্যাস্ট্রোলিভার, বাত-ব্যথা ও স্ট্রোক বিশেষজ্ঞ",
    department: "Cardiology",
    qualification:
      "এমবিবিএস (সিইউ), এফসিপিএস (কার্ডিওলজি), এফপি পিজিটি (মেডিসিন), এমএসিসি (আমেরিকা)",
    credentials: [
      "এমবিবিএস (সিইউ)",
      "এফসিপিএস (কার্ডিওলজি)",
      "এফপি পিজিটি (মেডিসিন)",
      "এমএসিসি (আমেরিকা)",
      "ইউরোপিয়ান সোসাইটি অব কার্ডিওলজির সদস্য",
      "নোয়াখালী মেডিকেল কলেজ হাসপাতাল, নোয়াখালী",
    ],
    experienceYears: 11,
    consultationFee: 0,
    rating: 4.9,
    bio: "মেডিসিন, হৃদরোগ, বক্ষব্যাধি, গ্যাস্ট্রোলিভার, বাত-ব্যথা ও স্ট্রোক বিশেষজ্ঞ এবং ইউরোপিয়ান সোসাইটি অব কার্ডিওলজির সদস্য।",
    chamberDays: "কার্ডে উল্লেখ নেই (হাসপাতাল থেকে নিশ্চিত করুন)",
    chamberTime: "কার্ডে উল্লেখ নেই (হাসপাতাল থেকে নিশ্চিত করুন)",
    scheduleNote:
      "চেম্বারের দিন ও সময় প্রদত্ত কার্ডের টেক্সটে পাওয়া যায়নি; অ্যাপয়েন্টমেন্টের আগে 01895-613801 নম্বরে যোগাযোগ করে নিশ্চিত হয়ে নিন।",
    availability: "সময়সূচীর জন্য কল করুন (01895-613801)",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    key: "dr-wahida-sultana",
    name: "ডাঃ ওয়াহিদা সুলতানা",
    specialty: "গাইনী, বন্ধ্যাত্ব ও স্ত্রীরোগ বিশেষজ্ঞ সার্জন",
    department: "Gynecology & Obstetrics",
    qualification:
      "এমবিবিএস (বিইউপি), পিজিটি (গাইনী অ্যান্ড অবস), সিএমইউ (আল্ট্রাসনোগ্রাফি)",
    credentials: [
      "এমবিবিএস (বিইউপি)",
      "পিজিটি (গাইনী অ্যান্ড অবস)",
      "সিএমইউ (আল্ট্রাসনোগ্রাফি)",
      "এইচএমও, ২৫০ শয্যা জেনারেল হাসপাতাল, নোয়াখালী",
    ],
    experienceYears: 7,
    consultationFee: 0,
    rating: 4.9,
    bio: "গাইনী, প্রসূতি, বন্ধ্যাত্ব ও স্ত্রীরোগ বিশেষজ্ঞ সার্জন এবং ২৫০ শয্যা জেনারেল হাসপাতাল, নোয়াখালীর এইচএমও।",
    chamberDays: "প্রতিদিন (শুক্রবার ব্যতীত)",
    chamberTime: "সকাল ১০টা–দুপুর ১টা",
    scheduleNote: "",
    availability: "প্রতিদিন (শুক্রবার ব্যতীত) · সকাল ১০টা–দুপুর ১টা",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    key: "dr-mun-ima-alam",
    name: "ডাঃ মুন-ইমা আলম",
    specialty: "মহিলা জেনারেল সার্জন; কোলোরেক্টাল ও ব্রেস্ট সার্জারি",
    department: "General Surgery",
    qualification: "এমবিবিএস, বিসিএস (স্বাস্থ্য), এফসিপিএস (সার্জারি)",
    credentials: [
      "এমবিবিএস",
      "বিসিএস (স্বাস্থ্য)",
      "এফসিপিএস (সার্জারি)",
      "কোলোরেক্টাল সার্জারি ও ব্রেস্ট সার্জারিতে বিশেষজ্ঞ",
    ],
    experienceYears: 9,
    consultationFee: 0,
    rating: 4.9,
    bio: "মহিলা জেনারেল সার্জন; কোলোরেক্টাল সার্জারি, ব্রেস্ট সার্জারি ও সাধারণ শল্য চিকিৎসায় বিশেষজ্ঞ।",
    chamberDays: "প্রতিদিন (শুক্রবার ব্যতীত)",
    chamberTime: "দুপুর ২টা–৩টা",
    scheduleNote: "",
    availability: "প্রতিদিন (শুক্রবার ব্যতীত) · দুপুর ২টা–৩টা",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    key: "dr-md-kamrul-hasan",
    name: "ডাঃ মোঃ কামরুল হাসান",
    specialty: "নবজাতক ও শিশুরোগ বিশেষজ্ঞ",
    department: "Pediatrics & Neonatology",
    qualification:
      "এমবিবিএস (সিইউ), বিসিএস (স্বাস্থ্য), ডিসিএইচ (শিশু স্বাস্থ্য), এমএসসি (নিউট্রিশন), সিসিডি (বারডেম)",
    credentials: [
      "এমবিবিএস (সিইউ)",
      "বিসিএস (স্বাস্থ্য)",
      "ডিসিএইচ (শিশু স্বাস্থ্য)",
      "এমএসসি (নিউট্রিশন)",
      "সিসিডি (বারডেম)",
      "সার্টিফিকেট কোর্স অন ডায়াবেটোলজি (বারডেম)",
    ],
    experienceYears: 10,
    consultationFee: 0,
    rating: 4.8,
    bio: "নবজাতক, শিশু স্বাস্থ্য, শিশু পুষ্টি ও ডায়াবেটোলজি বিশেষজ্ঞ চিকিৎসক।",
    chamberDays: "প্রতিদিন (শুক্রবার ব্যতীত)",
    chamberTime: "দুপুর ২টা–৩টা",
    scheduleNote:
      "কার্ডে সময় দুপুর ২টা–৩টা উল্লেখ আছে; হাসপাতালের হালনাগাদ শিডিউলের সঙ্গে মিলিয়ে নেবেন।",
    availability: "প্রতিদিন (শুক্রবার ব্যতীত) · দুপুর ২টা–৩টা",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
  {
    key: "dr-kamrul-ahsan-chowdhury",
    name: "ডাঃ কামরুল আহসান চৌধুরী",
    specialty: "নবজাতক ও শিশুরোগ বিশেষজ্ঞ সার্জন",
    department: "Pediatric Surgery",
    qualification: "এমবিবিএস (ঢাকা), এমএস (শিশু সার্জারি)",
    credentials: [
      "এমবিবিএস (ঢাকা)",
      "এমএস (শিশু সার্জারি), চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল, চট্টগ্রাম",
    ],
    experienceYears: 10,
    consultationFee: 0,
    rating: 4.9,
    bio: "নবজাতক ও শিশুরোগ বিশেষজ্ঞ সার্জন, চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল, চট্টগ্রাম থেকে এমএস (শিশু সার্জারি) সম্পন্ন।",
    chamberDays: "প্রতিদিন (শুক্রবার ব্যতীত)",
    chamberTime: "সকাল ১১টা–সন্ধ্যা ৭টা",
    scheduleNote: "",
    availability: "প্রতিদিন (শুক্রবার ব্যতীত) · সকাল ১১টা–সন্ধ্যা ৭টা",
    phone: "01895-613801",
    email: "trustonehospitalpvt@gmail.com",
    sourceUrl:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=800&q=80",
    featured: false,
  },
];

export const DEFAULT_SERVICES = [
  {
    title: "Cardiology & Heart Care",
    slug: "cardiology-heart-care",
    department: "Cardiology",
    shortDescription:
      "Comprehensive cardiac screening, 24/7 cath lab, ECG, and heart failure management.",
    description:
      "Our Cardiology Center integrates 24-hour coronary care units, stress echocardiography, angiography, and personalized cardiac rehabilitation led by internationally trained cardiologists.",
    icon: "HeartPulse",
    priceRange: "$90 - $450",
    features: [
      "24/7 Emergency Cath Lab",
      "Color Doppler Echocardiography",
      "Preventive Heart Screening",
      "Post-Op Cardiac Rehab",
    ],
    sourceUrl:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80",
    featured: true,
  },
  {
    title: "Neurology & Brain Center",
    slug: "neurology-brain-center",
    department: "Neurology",
    shortDescription:
      "Advanced stroke unit, EEG diagnostics, migraine care, and neuro-rehabilitation.",
    description:
      "Equipped with digital EEG, nerve conduction studies, and rapid thrombolysis stroke response teams to deliver timely neurological interventions.",
    icon: "Brain",
    priceRange: "$100 - $500",
    features: [
      "Rapid Stroke Response Unit",
      "Digital Video EEG & EMG",
      "Epilepsy & Migraine Clinic",
      "Neuro-Rehab Therapy",
    ],
    sourceUrl:
      "https://images.unsplash.com/photo-1559757175-5700dde675bc?auto=format&fit=crop&w=900&q=80",
    featured: true,
  },
  {
    title: "Orthopedics & Joint Surgery",
    slug: "orthopedics-joint-surgery",
    department: "Orthopedics",
    shortDescription:
      "Minimally invasive joint replacement, spine surgery, and sports injury recovery.",
    description:
      "Precision arthroscopy, total knee and hip arthroplasty, fracture fixation, and structured physiotherapy to restore pain-free mobility.",
    icon: "Bone",
    priceRange: "$85 - $600",
    features: [
      "Arthroscopic Sports Surgery",
      "Robotic Joint Replacement",
      "24/7 Trauma & Fracture Care",
      "Dedicated Physiotherapy Wing",
    ],
    sourceUrl:
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=900&q=80",
    featured: true,
  },
  {
    title: "Pediatrics & Neonatal Care",
    slug: "pediatrics-neonatal-care",
    department: "Pediatrics",
    shortDescription:
      "Family-centered care for newborns, children, vaccinations, and NICU support.",
    description:
      "Level-III Neonatal ICU, gentle child-friendly consultation suites, growth milestone tracking, and round-the-clock pediatric emergency care.",
    icon: "Baby",
    priceRange: "$60 - $220",
    features: [
      "Level-III NICU Facility",
      "Complete Vaccination Center",
      "Child Nutrition & Growth Clinic",
      "24/7 Pediatric Emergency",
    ],
    sourceUrl:
      "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=900&q=80",
    featured: true,
  },
  {
    title: "Modern Dental & Implants",
    slug: "modern-dental-implants",
    department: "Dental Care",
    shortDescription:
      "Painless laser dentistry, implants, orthodontics, and cosmetic smile restoration.",
    description:
      "Digital 3D CBCT dental imaging, invisible aligners, single-sitting root canal treatments, and strict hospital-grade sterilization.",
    icon: "Sparkles",
    priceRange: "$50 - $400",
    features: [
      "Digital 3D Dental Imaging",
      "Painless Root Canal Therapy",
      "Titanium Dental Implants",
      "Clear Aligners & Braces",
    ],
    sourceUrl:
      "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=900&q=80",
    featured: true,
  },
  {
    title: "Smart Lab & 3T MRI Diagnostics",
    slug: "smart-lab-diagnostics",
    department: "Diagnostics",
    shortDescription:
      "High-precision 3T MRI, 128-slice CT, automated pathology, and online reports.",
    description:
      "ISO-accredited diagnostic laboratory providing rapid molecular testing, digital X-ray, 4D ultrasound, and instant online patient portal access.",
    icon: "Microscope",
    priceRange: "$30 - $350",
    features: [
      "3T MRI & 128-Slice CT Scan",
      "Automated Pathology Lab",
      "Home Sample Collection",
      "Same-Day Digital Reports",
    ],
    sourceUrl:
      "https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?auto=format&fit=crop&w=900&q=80",
    featured: true,
  },
];

export const DEFAULT_BLOGS = [
  {
    title: "5 Early Signs Your Heart Needs a Preventive Checkup",
    slug: "5-early-signs-heart-preventive-checkup",
    category: "Cardiology",
    excerpt:
      "Learn the subtle cardiovascular indicators doctors recommend evaluating early to prevent major heart events.",
    content:
      "Cardiovascular health often sends quiet signals long before an emergency occurs. Persistent fatigue during light walks, mild chest tightness after meals, unexplained shortness of breath, irregular heartbeats, and elevated blood pressure should never be ignored. Annual lipid profiling, resting ECG, and lifestyle coaching at Hospil can lower long-term cardiac risk by over 60%.",
    author: "Dr. Ariful Islam",
    readTime: "4 min read",
    sourceUrl:
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "How 3T MRI Is Transforming Early Neurological Diagnosis",
    slug: "how-3t-mri-transforms-neurological-diagnosis",
    category: "Diagnostics",
    excerpt:
      "Higher magnetic field strength reveals micro-vascular details in half the scan time for calmer patient exams.",
    content:
      "Modern 3-Tesla MRI scanners capture crystal-clear brain and spine imagery with double the signal-to-noise ratio of conventional scanners. For patients experiencing recurring migraines, numbness, or balance changes, faster high-resolution imaging allows neurologists to establish pinpoint treatment plans on the very same day.",
    author: "Dr. Samira Chowdhury",
    readTime: "5 min read",
    sourceUrl:
      "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=900&q=80",
  },
  {
    title: "Childhood Vaccination Schedule: A Complete Parent Checklist",
    slug: "childhood-vaccination-schedule-parent-checklist",
    category: "Pediatrics",
    excerpt:
      "Stay confident on every immunization milestone from birth through school age with our pediatrician-approved guide.",
    content:
      "Timely immunization protects children against preventable illnesses while building durable lifelong immunity. Our pediatric team maintains automated reminder cards, cold-chain verified vaccines, and gentle low-discomfort administration techniques so every visit feels reassuring for both parents and kids.",
    author: "Dr. Farzana Rahman",
    readTime: "3 min read",
    sourceUrl:
      "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80",
  },
];

export async function seedDatabase(options?: {
  force?: boolean;
  doctorsOnly?: boolean;
}) {
  await connectDB();
  await ensureSuperAdmin();

  const summary = {
    adminEnsured: true,
    doctorsSeeded: 0,
    servicesSeeded: 0,
    blogsSeeded: 0,
    appointmentsSeeded: 0,
    cloudinaryHosted: 0,
  };

  const existingDoctors = await Doctor.countDocuments();
  if (existingDoctors === 0 || options?.force || options?.doctorsOnly) {
    if (options?.force || options?.doctorsOnly) await Doctor.deleteMany({});
    const docsToInsert = [];
    for (let idx = 0; idx < DEFAULT_DOCTORS.length; idx++) {
      const doc = DEFAULT_DOCTORS[idx];
      const hosted = await hostImage(
        doc.sourceUrl,
        "hospil/doctors",
        doc.key
      );
      if (hosted.publicId) summary.cloudinaryHosted += 1;
      docsToInsert.push({
        slugKey: doc.key,
        deleted: false,
        sortOrder: idx + 1,
        name: doc.name,
        specialty: doc.specialty,
        department: doc.department,
        qualification: doc.qualification,
        credentials: doc.credentials,
        experienceYears: doc.experienceYears,
        consultationFee: doc.consultationFee,
        rating: doc.rating,
        bio: doc.bio,
        availability: doc.availability,
        chamberDays: doc.chamberDays,
        chamberTime: doc.chamberTime,
        scheduleNote: doc.scheduleNote,
        hospitalName: HOSPITAL_INFO.name,
        hospitalAddress: HOSPITAL_INFO.address,
        phone: doc.phone,
        email: doc.email,
        imageUrl: hosted.url,
        imagePublicId: hosted.publicId,
        featured: doc.featured,
      });
    }
    await Doctor.insertMany(docsToInsert);
    summary.doctorsSeeded = docsToInsert.length;
  }

  if (options?.doctorsOnly) {
    return summary;
  }

  const existingServices = await Service.countDocuments();
  if (existingServices === 0 || options?.force) {
    if (options?.force) await Service.deleteMany({});
    const servicesToInsert = [];
    for (const svc of DEFAULT_SERVICES) {
      const hosted = await hostImage(
        svc.sourceUrl,
        "hospil/services",
        svc.slug
      );
      if (hosted.publicId) summary.cloudinaryHosted += 1;
      servicesToInsert.push({
        title: svc.title,
        slug: svc.slug,
        department: svc.department,
        shortDescription: svc.shortDescription,
        description: svc.description,
        icon: svc.icon,
        priceRange: svc.priceRange,
        features: svc.features,
        imageUrl: hosted.url,
        imagePublicId: hosted.publicId,
        featured: svc.featured,
      });
    }
    await Service.insertMany(servicesToInsert);
    summary.servicesSeeded = servicesToInsert.length;
  }

  const existingBlogs = await BlogPost.countDocuments();
  if (existingBlogs === 0 || options?.force) {
    if (options?.force) await BlogPost.deleteMany({});
    const blogsToInsert = [];
    for (const post of DEFAULT_BLOGS) {
      const hosted = await hostImage(
        post.sourceUrl,
        "hospil/blog",
        post.slug
      );
      if (hosted.publicId) summary.cloudinaryHosted += 1;
      blogsToInsert.push({
        title: post.title,
        slug: post.slug,
        category: post.category,
        excerpt: post.excerpt,
        content: post.content,
        author: post.author,
        readTime: post.readTime,
        imageUrl: hosted.url,
        imagePublicId: hosted.publicId,
        published: true,
      });
    }
    await BlogPost.insertMany(blogsToInsert);
    summary.blogsSeeded = blogsToInsert.length;
  }

  const existingAppointments = await Appointment.countDocuments();
  if (existingAppointments === 0) {
    const firstDoctor = await Doctor.findOne().lean();
    const sampleAppointments = [
      {
        bookingCode: "HSP-2026-101",
        patientName: "Mahmudul Hasan",
        patientEmail: "mahmud@example.com",
        patientPhone: "+8801712345678",
        doctorId: firstDoctor ? String(firstDoctor._id) : "",
        doctorName: firstDoctor?.name || "Dr. Ariful Islam",
        department: firstDoctor?.department || "Cardiology",
        appointmentDate: "2026-12-15",
        timeSlot: "10:30 AM",
        notes: "Routine annual heart screening",
        status: "confirmed",
      },
      {
        bookingCode: "HSP-2026-102",
        patientName: "Sadia Afrin",
        patientEmail: "sadia@example.com",
        patientPhone: "+8801812345678",
        doctorId: "",
        doctorName: "Dr. Nusrat Jahan",
        department: "Neurology",
        appointmentDate: "2026-12-16",
        timeSlot: "02:00 PM",
        notes: "Recurring migraine consultation",
        status: "pending",
      },
    ];
    await Appointment.insertMany(sampleAppointments);
    summary.appointmentsSeeded = sampleAppointments.length;
  }

  return summary;
}
