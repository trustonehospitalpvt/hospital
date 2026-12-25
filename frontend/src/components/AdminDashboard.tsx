import { Link } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  ArrowLeft,
  CalendarCheck,
  Check,
  Cloud,
  Copy,
  Database,
  FileText,
  ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Megaphone,
  MessageCircle,
  Pencil,
  Plus,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Stethoscope,
  Trash2,
  Users,
  X,
} from "lucide-react";
import CloudinaryUploader from "@/components/CloudinaryUploader";
import NoticeManager from "@/components/admin/NoticeManager";
import HeroSliderManager from "@/components/admin/HeroSliderManager";
import DailyDoctorListManager from "@/components/admin/DailyDoctorListManager";
import SocialChannelsManager from "@/components/admin/SocialChannelsManager";
import PageContentEditor from "@/components/admin/PageContentEditor";
import type {
  AppointmentDTO,
  BlogPostDTO,
  ContactMessageDTO,
  DoctorDTO,
  ServiceDTO,
} from "@/types/hospil";
import { apiFetch, setStoredToken } from "@/lib/api";

type TabId =
  | "overview"
  | "pages"
  | "daily-list"
  | "notices"
  | "hero-slides"
  | "social"
  | "doctors"
  | "services"
  | "appointments"
  | "blog"
  | "messages"
  | "media";

interface AdminUser {
  userId: string;
  email: string;
  name: string;
  role: string;
  tenantId?: string;
  permissions?: string[];
}

interface TenantSummary {
  slug: string;
  nameBn: string;
  nameEn: string;
  plan: string;
  status: string;
}

interface CloudMediaItem {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
  createdAt: string;
}

const DEFAULT_DEPARTMENTS = [
  "Burn & Plastic Surgery",
  "Medicine & Chest",
  "Cardiology",
  "Neuro-Medicine & Surgery",
  "Orthopedics",
  "Gynecology & Obstetrics",
  "Pediatrics & Neonatology",
  "Pediatric Surgery",
  "ENT",
  "Urology",
  "Dermatology & Venereology",
  "General Surgery",
  "Dental Care",
  "Diagnostics",
  "Neurology",
  "Pediatrics",
];

const EMPTY_DOC_FORM = {
  name: "",
  specialty: "",
  department: "Cardiology",
  qualification: "MBBS, MD",
  experienceYears: 8,
  consultationFee: 0,
  rating: 4.9,
  availability: "প্রতিদিন (শুক্রবার ব্যতীত) · দুপুর ২টা–রাত ৮টা",
  chamberDays: "",
  chamberTime: "",
  scheduleNote: "",
  phone: "01895-613801",
  email: "trustonehospitalpvt@gmail.com",
  credentials: [] as string[],
  featured: true,
  bio: "",
  imageUrl: "",
  imagePublicId: "",
};

const EMPTY_SVC_FORM = {
  title: "",
  department: "Cardiology",
  shortDescription: "",
  description: "",
  priceRange: "$80 - $300",
  features: "24/7 Care, Specialist Review, Digital Reports",
  imageUrl: "",
  imagePublicId: "",
};

export default function AdminDashboard({
  initialUser,
  initialTenant,
}: {
  initialUser: AdminUser | null;
  initialTenant?: TenantSummary | null;
}) {
  const [user, setUser] = useState<AdminUser | null>(initialUser);
  const [tenant, setTenant] = useState<TenantSummary | null>(initialTenant || null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<TabId>(() => {
    if (typeof window !== "undefined") {
      const p = new URLSearchParams(window.location.search).get("tab");
      if (
        p === "pages" ||
        p === "social" ||
        p === "daily-list" ||
        p === "notices" ||
        p === "hero-slides" ||
        p === "doctors" ||
        p === "services" ||
        p === "appointments" ||
        p === "blog" ||
        p === "messages" ||
        p === "media"
      ) {
        return p;
      }
    }
    return "overview";
  });
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState("");

  const [doctors, setDoctors] = useState<DoctorDTO[]>([]);
  const [services, setServices] = useState<ServiceDTO[]>([]);
  const [appointments, setAppointments] = useState<AppointmentDTO[]>([]);
  const [posts, setPosts] = useState<BlogPostDTO[]>([]);
  const [messages, setMessages] = useState<ContactMessageDTO[]>([]);
  const [media, setMedia] = useState<CloudMediaItem[]>([]);
  const [health, setHealth] = useState<{
    cloudName?: string;
    mode?: string;
  } | null>(null);

  // Forms
  const [editingDoctorId, setEditingDoctorId] = useState<string | null>(null);
  const [savingDoctor, setSavingDoctor] = useState(false);
  const [docForm, setDocForm] = useState(EMPTY_DOC_FORM);

  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [savingService, setSavingService] = useState(false);
  const [svcForm, setSvcForm] = useState(EMPTY_SVC_FORM);

  const [blogForm, setBlogForm] = useState({
    title: "",
    category: "Cardiology",
    excerpt: "",
    content: "",
    author: "Hospil Editorial Team",
    readTime: "4 min read",
    imageUrl: "",
    imagePublicId: "",
  });

  const [standaloneImage, setStandaloneImage] = useState({
    url: "",
    publicId: "",
  });
  const [copiedId, setCopiedId] = useState("");

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  }

  const fetchAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [hRes, dRes, sRes, aRes, bRes, mRes, cRes] = await Promise.all([
        apiFetch("/api/health", { cache: "no-store" }),
        apiFetch("/api/doctors", { cache: "no-store" }),
        apiFetch("/api/services", { cache: "no-store" }),
        apiFetch("/api/appointments", { cache: "no-store" }),
        apiFetch("/api/blog", { cache: "no-store" }),
        apiFetch("/api/contact", { cache: "no-store" }),
        apiFetch("/api/upload", { cache: "no-store" }),
      ]);

      if (hRes.ok) {
        const h = await hRes.json();
        setHealth({
          cloudName: h.cloudinary?.cloudName,
          mode: h.database?.mode,
        });
      }
      if (dRes.ok) setDoctors((await dRes.json()).doctors || []);
      if (sRes.ok) setServices((await sRes.json()).services || []);
      if (aRes.ok) setAppointments((await aRes.json()).appointments || []);
      if (bRes.ok) setPosts((await bRes.json()).posts || []);
      if (mRes.ok) setMessages((await mRes.json()).messages || []);
      if (cRes.ok) setMedia((await cRes.json()).images || []);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchAll();
    }
  }, [user, fetchAll]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    try {
      const res = await apiFetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid credentials");
      if (data.accessToken) setStoredToken(data.accessToken);
      setUser(data.user);
      if (data.tenant) setTenant(data.tenant);
      setPassword("");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await apiFetch("/api/auth/logout", { method: "POST" });
    setStoredToken(null);
    setUser(null);
  }

  async function handleSeed(force = false) {
    setSeeding(true);
    try {
      const res = await apiFetch("/api/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Seeding failed");
      showToast(
        `Seeded MongoDB! Hosted ${data.summary?.cloudinaryHosted || 0} images on Cloudinary.`
      );
      await fetchAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Seed error");
    } finally {
      setSeeding(false);
    }
  }

  function resetDoctorForm() {
    setEditingDoctorId(null);
    setDocForm(EMPTY_DOC_FORM);
  }

  function startEditDoctor(doc: DoctorDTO) {
    setEditingDoctorId(doc._id);
    setDocForm({
      name: doc.name || "",
      specialty: doc.specialty || "",
      department: doc.department || "Cardiology",
      qualification: doc.qualification || "",
      experienceYears: doc.experienceYears ?? 0,
      consultationFee: doc.consultationFee ?? 0,
      rating: doc.rating ?? 4.9,
      availability: doc.availability || "",
      chamberDays: doc.chamberDays || "",
      chamberTime: doc.chamberTime || "",
      scheduleNote: doc.scheduleNote || "",
      phone: doc.phone || "01895-613801",
      email: doc.email || "trustonehospitalpvt@gmail.com",
      credentials: doc.credentials || [],
      featured: doc.featured ?? true,
      bio: doc.bio || "",
      imageUrl: doc.imageUrl || "",
      imagePublicId: doc.imagePublicId || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSaveDoctor(e: React.FormEvent) {
    e.preventDefault();
    if (!docForm.imageUrl) {
      showToast("Please upload a doctor photo to Cloudinary first.");
      return;
    }
    setSavingDoctor(true);
    try {
      const isEditing = Boolean(editingDoctorId);
      const url = isEditing
        ? `/api/doctors/${encodeURIComponent(editingDoctorId!)}`
        : "/api/doctors";
      const res = await apiFetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(docForm),
      });
      if (res.ok) {
        showToast(
          isEditing ? "Doctor updated in MongoDB!" : "Doctor saved to MongoDB!"
        );
        resetDoctorForm();
        await fetchAll();
      } else {
        const err = await res.json();
        showToast(
          err.error ||
            (isEditing ? "Failed to update doctor" : "Failed to create doctor")
        );
      }
    } finally {
      setSavingDoctor(false);
    }
  }

  async function handleDeleteDoctor(id: string) {
    await apiFetch(`/api/doctors/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (editingDoctorId === id) {
      resetDoctorForm();
    }
    showToast("Doctor deleted from MongoDB & Cloudinary.");
    fetchAll();
  }

  function resetServiceForm() {
    setEditingServiceId(null);
    setSvcForm(EMPTY_SVC_FORM);
  }

  function startEditService(svc: ServiceDTO) {
    setEditingServiceId(svc._id);
    setSvcForm({
      title: svc.title || "",
      department: svc.department || "Cardiology",
      shortDescription: svc.shortDescription || "",
      description: svc.description || "",
      priceRange: svc.priceRange || "",
      features: Array.isArray(svc.features) ? svc.features.join(", ") : "",
      imageUrl: svc.imageUrl || "",
      imagePublicId: svc.imagePublicId || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSaveService(e: React.FormEvent) {
    e.preventDefault();
    if (!svcForm.imageUrl) {
      showToast("Please upload a department image to Cloudinary first.");
      return;
    }
    setSavingService(true);
    try {
      const isEditing = Boolean(editingServiceId);
      const url = isEditing
        ? `/api/services/${encodeURIComponent(editingServiceId!)}`
        : "/api/services";
      const res = await apiFetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(svcForm),
      });
      if (res.ok) {
        showToast(
          isEditing ? "Service updated in MongoDB!" : "Service saved to MongoDB!"
        );
        resetServiceForm();
        await fetchAll();
      } else {
        const err = await res.json();
        showToast(
          err.error ||
            (isEditing ? "Failed to update service" : "Failed to create service")
        );
      }
    } finally {
      setSavingService(false);
    }
  }

  async function handleDeleteService(id: string) {
    await apiFetch(`/api/services/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (editingServiceId === id) {
      resetServiceForm();
    }
    showToast("Service deleted.");
    fetchAll();
  }

  async function handleUpdateAppointment(id: string, status: string) {
    const res = await apiFetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json().catch(() => null);
    if (status === "confirmed" && data?.sms) {
      if (data.sms.status === "sent") {
        showToast("Appointment Confirmed & SMS sent to patient!");
      } else if (data.sms.status === "not_configured") {
        showToast("Appointment Confirmed! (BulkSMSBD key not configured.)");
      } else {
        showToast(`Confirmed, but SMS failed: ${data.sms.detail || "Check BulkSMSBD"}`);
      }
    } else {
      showToast(`Appointment marked as ${status}.`);
    }
    fetchAll();
  }

  async function handleDeleteAppointment(id: string) {
    await apiFetch(`/api/appointments/${id}`, { method: "DELETE" });
    showToast("Appointment removed.");
    fetchAll();
  }

  async function handleCreateBlog(e: React.FormEvent) {
    e.preventDefault();
    if (!blogForm.imageUrl) {
      showToast("Please upload a cover image to Cloudinary first.");
      return;
    }
    const res = await apiFetch("/api/blog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(blogForm),
    });
    if (res.ok) {
      showToast("Article published to MongoDB!");
      setBlogForm({
        title: "",
        category: "Cardiology",
        excerpt: "",
        content: "",
        author: "Hospil Editorial Team",
        readTime: "4 min read",
        imageUrl: "",
        imagePublicId: "",
      });
      fetchAll();
    } else {
      const err = await res.json();
      showToast(err.error || "Failed to publish post");
    }
  }

  async function handleDeleteBlog(id: string) {
    await apiFetch(`/api/blog/${id}`, { method: "DELETE" });
    showToast("Article deleted.");
    fetchAll();
  }

  async function handleMarkRead(id: string, status: "read" | "unread") {
    await apiFetch(`/api/contact/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchAll();
  }

  async function handleDeleteMessage(id: string) {
    await apiFetch(`/api/contact/${id}`, { method: "DELETE" });
    showToast("Message deleted.");
    fetchAll();
  }

  async function handleDeleteMedia(publicId: string) {
    await apiFetch(`/api/upload?publicId=${encodeURIComponent(publicId)}`, {
      method: "DELETE",
    });
    showToast("Deleted image from Cloudinary.");
    fetchAll();
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0A1D37] via-slate-900 to-teal-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-sky-600 text-white flex items-center justify-center mx-auto shadow-lg">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#0A1D37]">
              Hospil Admin Portal
            </h1>
            <p className="text-xs text-slate-500">
              Sign in with your ENV Super Admin credentials to manage MongoDB
              records &amp; Cloudinary uploads.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 text-xs font-medium border border-red-200">
              {authError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter ADMIN_PASSWORD"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Sign In to Dashboard</span>
            </button>
          </form>

          <div className="text-center pt-2 border-t border-slate-100">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-teal-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Hospital Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const ALL_TABS: { id: TabId; label: string; icon: React.ElementType; count?: number }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "pages", label: "Page Editor (CMS)", icon: FileText },
    { id: "daily-list", label: "Daily Doctor List", icon: CalendarCheck },
    { id: "notices", label: "Notice Bar", icon: Megaphone },
    { id: "hero-slides", label: "Hero Slider", icon: SlidersHorizontal },
    { id: "social", label: "FB & WhatsApp", icon: MessageCircle },
    { id: "doctors", label: "Doctors", icon: Users, count: doctors.length },
    { id: "services", label: "Services", icon: Stethoscope, count: services.length },
    { id: "appointments", label: "Appointments", icon: CalendarCheck, count: appointments.length },
    { id: "blog", label: "Blog Posts", icon: FileText, count: posts.length },
    { id: "messages", label: "Messages", icon: Mail, count: messages.length },
    { id: "media", label: "Cloudinary", icon: ImageIcon, count: media.length },
  ];

  const TABS =
    user.role === "staff" && Array.isArray(user.permissions) && user.permissions.length > 0
      ? ALL_TABS.filter((t) => t.id === "overview" || user.permissions!.includes(t.id))
      : ALL_TABS;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar */}
      <header className="bg-[#0A1D37] text-white sticky top-0 z-30 shadow-md no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-400 to-sky-500 flex items-center justify-center">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <span className="font-extrabold text-lg">
                Hospil <span className="text-teal-400">Admin</span>
              </span>
            </Link>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[11px] text-teal-300">
              <Database className="w-3 h-3" />
              MongoDB {health?.mode || "prod"}
            </span>
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-[11px] text-sky-300">
              <Cloud className="w-3 h-3" />
              Cloudinary: {health?.cloudName || "connected"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {tenant && (
              <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/30 text-[11px] font-bold text-amber-200 uppercase">
                {tenant.plan} Plan
              </span>
            )}
            {user.role === "super_admin" && (
              <Link
                to="/super-admin"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-[#0A1D37] text-xs font-extrabold transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Super Admin
              </Link>
            )}
            <button
              type="button"
              onClick={fetchAll}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              title="Refresh Data"
            >
              <RefreshCw className={`w-4 h-4 ${loadingData ? "animate-spin" : ""}`} />
            </button>
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
            >
              View Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0A1D37] text-white px-5 py-3 rounded-2xl shadow-xl border border-teal-500/40 text-sm font-medium no-print">
          {toast}
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-6">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200/80 shadow-xs no-print">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${active
                  ? "bg-teal-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100"
                  }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
                {typeof t.count === "number" && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${active ? "bg-white/20 text-white" : "bg-slate-200 text-slate-700"
                      }`}
                  >
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ALL PAGES CMS EDITOR */}
        {activeTab === "pages" && (
          <PageContentEditor showToast={showToast} tenantId={user.tenantId} />
        )}

        {/* DAILY DOCTOR LIST BUILDER (12 Demo Poster Styles + AI Sync) */}
        {activeTab === "daily-list" && (
          <DailyDoctorListManager doctors={doctors} showToast={showToast} />
        )}

        {/* SLIDING NOTICE BAR */}
        {activeTab === "notices" && <NoticeManager showToast={showToast} />}

        {/* HERO SLIDER MANAGER */}
        {activeTab === "hero-slides" && (
          <HeroSliderManager showToast={showToast} />
        )}

        {/* FACEBOOK MESSENGER & WHATSAPP AUTO-REPLY */}
        {activeTab === "social" && (
          <SocialChannelsManager showToast={showToast} />
        )}

        {/* OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: "Total Doctors", value: doctors.length, color: "text-teal-600" },
                { label: "Medical Services", value: services.length, color: "text-sky-600" },
                { label: "Appointments", value: appointments.length, color: "text-indigo-600" },
                { label: "Cloudinary Assets", value: media.length, color: "text-amber-600" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs"
                >
                  <p className="text-xs font-semibold text-slate-500">
                    {stat.label}
                  </p>
                  <p className={`text-3xl font-extrabold mt-2 ${stat.color}`}>
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#0A1D37]">
                  Welcome, {user.name}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Signed in as <strong>{user.email}</strong> ({user.role}). All
                  records sync live to MongoDB Atlas and images host directly on
                  Cloudinary.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => handleSeed(false)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
                >
                  {seeding ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Database className="w-4 h-4" />
                  )}
                  Seed Missing Data
                </button>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => handleSeed(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                >
                  Re-seed &amp; Re-host Images
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DOCTORS TAB */}
        {activeTab === "doctors" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveDoctor}
              className={`lg:col-span-5 bg-white rounded-3xl p-6 border shadow-xs space-y-4 h-fit ${
                editingDoctorId ? "border-teal-400 ring-2 ring-teal-100" : "border-slate-100"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold text-base text-[#0A1D37] flex items-center gap-2">
                  {editingDoctorId ? (
                    <Pencil className="w-4 h-4 text-teal-600" />
                  ) : (
                    <Plus className="w-4 h-4 text-teal-600" />
                  )}
                  {editingDoctorId ? "Edit Specialist Doctor" : "Add Specialist Doctor"}
                </h2>
                {editingDoctorId && (
                  <button
                    type="button"
                    onClick={resetDoctorForm}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                    Cancel
                  </button>
                )}
              </div>

              <CloudinaryUploader
                folder="hospil/doctors"
                label="Doctor Portrait (Cloudinary)"
                value={docForm.imageUrl}
                publicId={docForm.imagePublicId}
                onChange={(url, publicId) =>
                  setDocForm((f) => ({ ...f, imageUrl: url, imagePublicId: publicId }))
                }
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Doctor Full Name"
                  value={docForm.name}
                  onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  required
                  placeholder="Specialty (e.g. Cardiologist)"
                  value={docForm.specialty}
                  onChange={(e) =>
                    setDocForm({ ...docForm, specialty: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <select
                  value={docForm.department}
                  onChange={(e) =>
                    setDocForm({ ...docForm, department: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {Array.from(
                    new Set([
                      ...DEFAULT_DEPARTMENTS,
                      ...doctors.map((d) => d.department).filter(Boolean),
                      docForm.department,
                    ])
                  )
                    .filter(Boolean)
                    .map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                </select>
                <input
                  required
                  placeholder="Qualification (MBBS, MD)"
                  value={docForm.qualification}
                  onChange={(e) =>
                    setDocForm({ ...docForm, qualification: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="number"
                  placeholder="Years Experience"
                  value={docForm.experienceYears}
                  onChange={(e) =>
                    setDocForm({
                      ...docForm,
                      experienceYears: Number(e.target.value),
                    })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  type="number"
                  placeholder="Fee (৳ / $)"
                  value={docForm.consultationFee}
                  onChange={(e) =>
                    setDocForm({
                      ...docForm,
                      consultationFee: Number(e.target.value),
                    })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  placeholder="Chamber Days (e.g. প্রতিদিন)"
                  value={docForm.chamberDays}
                  onChange={(e) =>
                    setDocForm({ ...docForm, chamberDays: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  placeholder="Chamber Time (e.g. দুপুর ২টা–রাত ৮টা)"
                  value={docForm.chamberTime}
                  onChange={(e) =>
                    setDocForm({ ...docForm, chamberTime: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  placeholder="Phone / Hotline"
                  value={docForm.phone}
                  onChange={(e) =>
                    setDocForm({ ...docForm, phone: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  placeholder="Email"
                  value={docForm.email}
                  onChange={(e) =>
                    setDocForm({ ...docForm, email: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <input
                placeholder="Availability Schedule"
                value={docForm.availability}
                onChange={(e) =>
                  setDocForm({ ...docForm, availability: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />

              <textarea
                required
                rows={3}
                placeholder="Short professional bio..."
                value={docForm.bio}
                onChange={(e) => setDocForm({ ...docForm, bio: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={savingDoctor}
                  className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                >
                  {savingDoctor && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingDoctorId ? "Update Doctor" : "Save Doctor to MongoDB"}
                </button>
                {editingDoctorId && (
                  <button
                    type="button"
                    onClick={resetDoctorForm}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {doctors.map((doc) => (
                <div
                  key={doc._id}
                  className={`bg-white rounded-2xl p-4 border shadow-xs flex items-center gap-4 transition-colors ${
                    editingDoctorId === doc._id
                      ? "border-teal-500 bg-teal-50/40"
                      : "border-slate-100"
                  }`}
                >
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                    <img
                      src={doc.imageUrl}
                      alt={doc.name}
                      className="absolute inset-0 w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm text-[#0A1D37]">{doc.name}</p>
                    <p className="text-xs text-teal-700 font-medium">
                      {doc.specialty} · {doc.department}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {doc.qualification} · ৳{doc.consultationFee}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditDoctor(doc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-teal-700 bg-teal-50 hover:bg-teal-100 text-xs font-semibold transition-colors"
                      title="Edit Doctor"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteDoctor(doc._id)}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                      title="Delete Doctor"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SERVICES TAB */}
        {activeTab === "services" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleSaveService}
              className={`lg:col-span-5 bg-white rounded-3xl p-6 border shadow-xs space-y-4 h-fit ${
                editingServiceId ? "border-teal-400 ring-2 ring-teal-100" : "border-slate-100"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold text-base text-[#0A1D37] flex items-center gap-2">
                  {editingServiceId ? (
                    <Pencil className="w-4 h-4 text-teal-600" />
                  ) : (
                    <Plus className="w-4 h-4 text-teal-600" />
                  )}
                  {editingServiceId ? "Edit Medical Service" : "Add Medical Service"}
                </h2>
                {editingServiceId && (
                  <button
                    type="button"
                    onClick={resetServiceForm}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                  >
                    <X className="w-3.5 h-3.5" />
                    Cancel
                  </button>
                )}
              </div>

              <CloudinaryUploader
                folder="hospil/services"
                label="Service Cover Photo (Cloudinary)"
                value={svcForm.imageUrl}
                publicId={svcForm.imagePublicId}
                onChange={(url, publicId) =>
                  setSvcForm((f) => ({ ...f, imageUrl: url, imagePublicId: publicId }))
                }
              />

              <input
                required
                placeholder="Service Title"
                value={svcForm.title}
                onChange={(e) => setSvcForm({ ...svcForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Department"
                  value={svcForm.department}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, department: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  placeholder="Price Range ($60 - $250)"
                  value={svcForm.priceRange}
                  onChange={(e) =>
                    setSvcForm({ ...svcForm, priceRange: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <input
                required
                placeholder="Short Summary"
                value={svcForm.shortDescription}
                onChange={(e) =>
                  setSvcForm({ ...svcForm, shortDescription: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <textarea
                rows={3}
                placeholder="Detailed Description"
                value={svcForm.description}
                onChange={(e) =>
                  setSvcForm({ ...svcForm, description: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                placeholder="Features (comma separated)"
                value={svcForm.features}
                onChange={(e) =>
                  setSvcForm({ ...svcForm, features: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={savingService}
                  className="flex-1 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
                >
                  {savingService && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingServiceId ? "Update Service" : "Save Service to MongoDB"}
                </button>
                {editingServiceId && (
                  <button
                    type="button"
                    onClick={resetServiceForm}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {services.map((svc) => (
                <div
                  key={svc._id}
                  className={`bg-white rounded-2xl p-4 border shadow-xs flex items-center gap-4 transition-colors ${
                    editingServiceId === svc._id
                      ? "border-teal-500 bg-teal-50/40"
                      : "border-slate-100"
                  }`}
                >
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                    <img
                      src={svc.imageUrl}
                      alt={svc.title}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm text-[#0A1D37]">{svc.title}</p>
                    <p className="text-xs text-teal-700">
                      {svc.department} · {svc.priceRange}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {svc.shortDescription}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditService(svc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-teal-700 bg-teal-50 hover:bg-teal-100 text-xs font-semibold transition-colors"
                      title="Edit Service"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteService(svc._id)}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                      title="Delete Service"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* APPOINTMENTS TAB */}
        {activeTab === "appointments" && (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-5 py-3.5">Code</th>
                  <th className="px-5 py-3.5">Patient</th>
                  <th className="px-5 py-3.5">Doctor / Dept</th>
                  <th className="px-5 py-3.5">Schedule</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">SMS Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.map((apt) => (
                  <tr key={apt._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 font-mono text-xs font-bold text-teal-700">
                      {apt.bookingCode}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#0A1D37]">
                        {apt.patientName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {apt.patientPhone} · {apt.patientEmail}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">{apt.doctorName}</p>
                      <p className="text-xs text-slate-500">{apt.department}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      <p className="font-semibold text-slate-800">
                        {apt.appointmentDate}
                      </p>
                      <p>{apt.timeSlot}</p>
                    </td>
                    <td className="px-5 py-4">
                      <select
                        value={apt.status}
                        onChange={(e) =>
                          handleUpdateAppointment(apt._id, e.target.value)
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold bg-white"
                      >
                        <option value="pending">Pending</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-5 py-4">
                      {apt.smsStatus === "sent" ? (
                        <div title={apt.smsDetail || "SMS sent successfully"}>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold whitespace-nowrap">
                            ✓ Sent
                          </span>
                          {apt.smsSentAt && (
                            <p className="text-[10px] text-slate-400 mt-1 whitespace-nowrap">
                              {new Date(apt.smsSentAt).toLocaleString("en-GB", {
                                timeZone: "Asia/Dhaka",
                                day: "2-digit",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          )}
                        </div>
                      ) : apt.smsStatus === "failed" ? (
                        <div title={apt.smsDetail || "SMS failed"}>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-700 text-[11px] font-bold whitespace-nowrap">
                            ✗ Failed
                          </span>
                          {apt.smsDetail && (
                            <p className="text-[10px] text-rose-600 mt-1 max-w-[160px] truncate">
                              {apt.smsDetail}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span
                          title={
                            apt.smsDetail ||
                            "SMS will be sent when marked Confirmed."
                          }
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${
                            apt.status === "pending"
                              ? "bg-amber-50 text-amber-700 border border-amber-200/80"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {apt.status === "pending" ? "Pending" : "Not Sent"}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteAppointment(apt._id)}
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* BLOG TAB */}
        {activeTab === "blog" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleCreateBlog}
              className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-xs space-y-4 h-fit"
            >
              <h2 className="font-bold text-base text-[#0A1D37]">
                Publish Health Article
              </h2>
              <CloudinaryUploader
                folder="hospil/blog"
                label="Article Cover Image (Cloudinary)"
                value={blogForm.imageUrl}
                publicId={blogForm.imagePublicId}
                onChange={(url, publicId) =>
                  setBlogForm((f) => ({ ...f, imageUrl: url, imagePublicId: publicId }))
                }
              />
              <input
                required
                placeholder="Article Title"
                value={blogForm.title}
                onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Category"
                  value={blogForm.category}
                  onChange={(e) =>
                    setBlogForm({ ...blogForm, category: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
                <input
                  placeholder="Author"
                  value={blogForm.author}
                  onChange={(e) =>
                    setBlogForm({ ...blogForm, author: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <input
                required
                placeholder="Short Excerpt"
                value={blogForm.excerpt}
                onChange={(e) =>
                  setBlogForm({ ...blogForm, excerpt: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <textarea
                required
                rows={4}
                placeholder="Full article body..."
                value={blogForm.content}
                onChange={(e) =>
                  setBlogForm({ ...blogForm, content: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold"
              >
                Publish Article
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {posts.map((post) => (
                <div
                  key={post._id}
                  className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex items-center gap-4"
                >
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm text-[#0A1D37]">{post.title}</p>
                    <p className="text-xs text-teal-700">
                      {post.category} · {post.author}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteBlog(post._id)}
                    className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MESSAGES TAB */}
        {activeTab === "messages" && (
          <div className="space-y-3">
            {messages.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center text-slate-500 text-sm">
                No contact inquiries yet.
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m._id}
                  className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${m.status === "unread"
                          ? "bg-teal-100 text-teal-800"
                          : "bg-slate-100 text-slate-600"
                          }`}
                      >
                        {m.status}
                      </span>
                      <p className="font-bold text-sm text-[#0A1D37]">
                        {m.subject}
                      </p>
                    </div>
                    <p className="text-xs text-slate-500">
                      {m.name} ({m.email} {m.phone ? `· ${m.phone}` : ""})
                    </p>
                    <p className="text-sm text-slate-700 pt-1">{m.message}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        handleMarkRead(
                          m._id,
                          m.status === "unread" ? "read" : "unread"
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                    >
                      Mark {m.status === "unread" ? "Read" : "Unread"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteMessage(m._id)}
                      className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* CLOUDINARY MEDIA TAB */}
        {activeTab === "media" && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs max-w-xl">
              <CloudinaryUploader
                folder="hospil/gallery"
                label="Upload Any Image Directly to Cloudinary"
                value={standaloneImage.url}
                publicId={standaloneImage.publicId}
                onChange={(url, publicId) => {
                  setStandaloneImage({ url, publicId });
                  if (url) {
                    showToast("Image hosted on Cloudinary!");
                    fetchAll();
                  }
                }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              {media.map((item) => (
                <div
                  key={item.publicId}
                  className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-xs flex flex-col"
                >
                  <div className="relative h-36 bg-slate-100">
                    <img
                      src={item.url}
                      alt={item.publicId}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3 space-y-2">
                    <p className="text-[11px] font-mono text-slate-600 truncate">
                      {item.publicId}
                    </p>
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(item.url);
                          setCopiedId(item.publicId);
                          setTimeout(() => setCopiedId(""), 1500);
                        }}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-900"
                      >
                        {copiedId === item.publicId ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedId === item.publicId ? "Copied" : "Copy"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMedia(item.publicId)}
                        className="text-rose-600 hover:text-rose-800"
                        title="Delete from Cloudinary"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

