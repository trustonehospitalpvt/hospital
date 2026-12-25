import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowLeft,
  Building2,
  CheckCircle2,
  History,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
  UserX,
  X,
} from 'lucide-react';
import { apiFetch, setStoredToken } from '@/lib/api';

type SuperTab = 'overview' | 'admins' | 'tenants' | 'audit';

interface SessionUser {
  userId: string;
  email: string;
  name: string;
  role: string;
  tenantId?: string;
}

interface AdminRecord {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'super_admin' | 'admin' | 'staff';
  status?: 'active' | 'suspended';
  tenantId?: string;
  permissions?: string[];
  notes?: string;
  lastLoginAt?: string;
  createdAt?: string;
}

interface TenantRecord {
  _id: string;
  slug: string;
  nameBn: string;
  nameEn: string;
  customDomain?: string;
  plan: 'starter' | 'professional' | 'enterprise';
  status: 'active' | 'trial' | 'suspended';
  maxAdmins: number;
  maxDoctors: number;
  monthlyPrice: number;
  contactEmail?: string;
  contactPhone?: string;
  expiresAt?: string;
  adminCount?: number;
  activeAdminCount?: number;
  features: {
    aiChatbot: boolean;
    smsBooking: boolean;
    socialAutoReply: boolean;
    customBranding: boolean;
    fullCms: boolean;
  };
  notes?: string;
}

interface AuditLogItem {
  _id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetLabel: string;
  tenantId: string;
  details: string;
  createdAt: string;
}

interface OverviewStats {
  totalTenants: number;
  activeTenants: number;
  trialTenants: number;
  suspendedTenants: number;
  mrr: number;
  totalAdmins: number;
  superAdmins: number;
  admins: number;
  staff: number;
  activeUsers: number;
  suspendedUsers: number;
  doctorsCount: number;
  servicesCount: number;
  appointmentsCount: number;
  blogsCount: number;
  planCounts: { starter: number; professional: number; enterprise: number };
}

const PERMISSION_LABELS: Record<string, string> = {
  pages: 'Page Editor (CMS)',
  'daily-list': 'Daily Doctor List',
  notices: 'Notice Bar',
  'hero-slides': 'Hero Slider',
  social: 'FB & WhatsApp',
  doctors: 'Doctors',
  services: 'Services',
  appointments: 'Appointments',
  blog: 'Blog Posts',
  messages: 'Messages',
  media: 'Cloudinary Media',
};

const EMPTY_ADMIN_FORM = {
  name: '',
  email: '',
  password: '',
  phone: '',
  role: 'admin' as 'super_admin' | 'admin' | 'staff',
  status: 'active' as 'active' | 'suspended',
  tenantId: 'default',
  permissions: Object.keys(PERMISSION_LABELS),
  notes: '',
};

const EMPTY_TENANT_FORM = {
  slug: '',
  nameBn: '',
  nameEn: '',
  customDomain: '',
  plan: 'professional' as 'starter' | 'professional' | 'enterprise',
  status: 'active' as 'active' | 'trial' | 'suspended',
  maxAdmins: 5,
  maxDoctors: 100,
  monthlyPrice: 3500,
  contactEmail: '',
  contactPhone: '',
  expiresAt: '',
  features: {
    aiChatbot: true,
    smsBooking: true,
    socialAutoReply: true,
    customBranding: true,
    fullCms: true,
  },
  notes: '',
};

export default function SuperAdminDashboard({
  initialUser,
}: {
  initialUser: SessionUser | null;
}) {
  const [user, setUser] = useState<SessionUser | null>(initialUser);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<SuperTab>('overview');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');

  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [tenants, setTenants] = useState<TenantRecord[]>([]);
  const [logs, setLogs] = useState<AuditLogItem[]>([]);

  // Admin modal/form state
  const [editingAdminId, setEditingAdminId] = useState<string | null>(null);
  const [adminForm, setAdminForm] = useState(EMPTY_ADMIN_FORM);
  const [savingAdmin, setSavingAdmin] = useState(false);
  const [resetTarget, setResetTarget] = useState<AdminRecord | null>(null);
  const [newPassword, setNewPassword] = useState('');

  // Tenant form state
  const [editingTenantId, setEditingTenantId] = useState<string | null>(null);
  const [tenantForm, setTenantForm] = useState(EMPTY_TENANT_FORM);
  const [savingTenant, setSavingTenant] = useState(false);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  }

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ovRes, admRes, tenRes, logRes] = await Promise.all([
        apiFetch('/api/super-admin/overview', { cache: 'no-store' }),
        apiFetch('/api/super-admin/admins', { cache: 'no-store' }),
        apiFetch('/api/super-admin/tenants', { cache: 'no-store' }),
        apiFetch('/api/super-admin/audit-logs', { cache: 'no-store' }),
      ]);
      if (ovRes.ok) {
        const j = await ovRes.json();
        setStats(j.stats || null);
      }
      if (admRes.ok) setAdmins((await admRes.json()).admins || []);
      if (tenRes.ok) setTenants((await tenRes.json()).tenants || []);
      if (logRes.ok) setLogs((await logRes.json()).logs || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'super_admin') {
      fetchAll();
    }
  }, [user, fetchAll]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await apiFetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid credentials');
      if (data.user?.role !== 'super_admin') {
        throw new Error(
          'Access denied. Only Super Admin accounts can enter this portal.'
        );
      }
      if (data.accessToken) setStoredToken(data.accessToken);
      setUser(data.user);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    await apiFetch('/api/auth/logout', { method: 'POST' });
    setStoredToken(null);
    setUser(null);
  }

  async function handleSaveAdmin(e: React.FormEvent) {
    e.preventDefault();
    setSavingAdmin(true);
    try {
      const isEdit = Boolean(editingAdminId);
      const url = isEdit
        ? `/api/super-admin/admins/${editingAdminId}`
        : '/api/super-admin/admins';
      const payload = isEdit
        ? {
            name: adminForm.name,
            phone: adminForm.phone,
            role: adminForm.role,
            status: adminForm.status,
            tenantId: adminForm.tenantId,
            permissions: adminForm.permissions,
            notes: adminForm.notes,
          }
        : adminForm;

      const res = await apiFetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save admin');
      showToast(isEdit ? 'Admin updated!' : 'New admin created!');
      setEditingAdminId(null);
      setAdminForm(EMPTY_ADMIN_FORM);
      await fetchAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error saving admin');
    } finally {
      setSavingAdmin(false);
    }
  }

  async function toggleAdminStatus(adm: AdminRecord) {
    const nextStatus = adm.status === 'suspended' ? 'active' : 'suspended';
    try {
      const res = await apiFetch(`/api/super-admin/admins/${adm._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update status');
      showToast(`Account ${nextStatus === 'active' ? 'activated' : 'suspended'}.`);
      await fetchAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Action failed');
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!resetTarget) return;
    try {
      const res = await apiFetch(
        `/api/super-admin/admins/${resetTarget._id}/password`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password: newPassword }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Reset failed');
      showToast(`Password reset for ${resetTarget.email}`);
      setResetTarget(null);
      setNewPassword('');
      await fetchAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to reset password');
    }
  }

  async function handleDeleteAdmin(adm: AdminRecord) {
    if (!confirm(`Delete account "${adm.email}" permanently?`)) return;
    try {
      const res = await apiFetch(`/api/super-admin/admins/${adm._id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      showToast('Admin account deleted.');
      await fetchAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to delete');
    }
  }

  async function handleSaveTenant(e: React.FormEvent) {
    e.preventDefault();
    setSavingTenant(true);
    try {
      const isEdit = Boolean(editingTenantId);
      const url = isEdit
        ? `/api/super-admin/tenants/${editingTenantId}`
        : '/api/super-admin/tenants';
      const res = await apiFetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tenantForm),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save tenant');
      showToast(isEdit ? 'Tenant updated!' : 'New SaaS organization created!');
      setEditingTenantId(null);
      setTenantForm(EMPTY_TENANT_FORM);
      await fetchAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error saving tenant');
    } finally {
      setSavingTenant(false);
    }
  }

  async function handleDeleteTenant(t: TenantRecord) {
    if (!confirm(`Delete organization "${t.nameEn}" (${t.slug})?`)) return;
    try {
      const res = await apiFetch(`/api/super-admin/tenants/${t._id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      showToast('Tenant deleted.');
      await fetchAll();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  function applyPlanPreset(plan: 'starter' | 'professional' | 'enterprise') {
    const presets = {
      starter: {
        maxAdmins: 2,
        maxDoctors: 20,
        monthlyPrice: 1500,
        features: {
          aiChatbot: false,
          smsBooking: true,
          socialAutoReply: false,
          customBranding: true,
          fullCms: true,
        },
      },
      professional: {
        maxAdmins: 5,
        maxDoctors: 100,
        monthlyPrice: 3500,
        features: {
          aiChatbot: true,
          smsBooking: true,
          socialAutoReply: true,
          customBranding: true,
          fullCms: true,
        },
      },
      enterprise: {
        maxAdmins: 50,
        maxDoctors: 1000,
        monthlyPrice: 8000,
        features: {
          aiChatbot: true,
          smsBooking: true,
          socialAutoReply: true,
          customBranding: true,
          fullCms: true,
        },
      },
    };
    setTenantForm({ ...tenantForm, plan, ...presets[plan] });
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-[#0A1D37] to-amber-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 text-white flex items-center justify-center mx-auto shadow-lg">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#0A1D37]">
              SaaS Super Admin
            </h1>
            <p className="text-xs text-slate-500">
              Platform-level portal to manage Admins, Staff permissions,
              Organizations, and Subscription plans.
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
                Super Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="superadmin@example.com"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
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
                placeholder="Enter password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-[#0A1D37] text-sm font-extrabold flex items-center justify-center gap-2 transition-colors"
            >
              {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              Sign In as Super Admin
            </button>
          </form>

          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-semibold">
            <Link to="/admin" className="text-teal-700 hover:underline">
              Admin Login →
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-slate-500 hover:text-slate-800"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (user.role !== 'super_admin') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold text-[#0A1D37]">
            Super Admin Access Required
          </h1>
          <p className="text-sm text-slate-600">
            You are signed in as <strong>{user.email}</strong> ({user.role}).
            Only <strong>super_admin</strong> accounts can manage platform admins
            and SaaS tenants.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              to="/admin"
              className="px-5 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold"
            >
              Go to Admin Panel
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  const TABS: Array<{
    id: SuperTab;
    label: string;
    icon: React.ElementType;
    count?: number;
  }> = [
    { id: 'overview', label: 'SaaS Overview', icon: LayoutDashboard },
    { id: 'admins', label: 'Manage Admins', icon: Users, count: admins.length },
    {
      id: 'tenants',
      label: 'Tenants & Plans',
      icon: Building2,
      count: tenants.length,
    },
    { id: 'audit', label: 'Audit Logs', icon: History, count: logs.length },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top Bar */}
      <header className="bg-slate-950 text-white sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-base sm:text-lg">
                Super <span className="text-amber-400">Admin</span>
              </span>
              <span className="hidden sm:inline-block ml-2 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-[10px] font-bold">
                SAAS CONTROL
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={fetchAll}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-xs font-bold"
            >
              <Activity className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Admin CMS</span>
            </Link>
            <Link
              to="/"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold"
            >
              Live Site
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
        <div className="fixed bottom-5 right-5 z-50 bg-slate-950 text-white px-5 py-3 rounded-2xl shadow-xl border border-amber-400/40 text-sm font-medium">
          {toast}
        </div>
      )}

      {/* Password Reset Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleResetPassword}
            className="bg-white rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-[#0A1D37]">Reset Password</h3>
              <button
                type="button"
                onClick={() => {
                  setResetTarget(null);
                  setNewPassword('');
                }}
                className="p-1 text-slate-500 hover:bg-slate-100 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Setting a new password for <strong>{resetTarget.email}</strong>
            </p>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 6 chars)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-[#0A1D37] text-sm font-extrabold"
            >
              Update Password
            </button>
          </form>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 space-y-6">
        {/* Tabs */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200/80 shadow-xs">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-950 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{t.label}</span>
                {typeof t.count === 'number' && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      active
                        ? 'bg-amber-400/25 text-amber-300'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* OVERVIEW */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                {
                  label: 'Total Organizations',
                  value: stats.totalTenants,
                  sub: `${stats.activeTenants} active · ${stats.trialTenants} trial`,
                  color: 'text-indigo-600',
                },
                {
                  label: 'Admin & Staff Accounts',
                  value: stats.totalAdmins,
                  sub: `${stats.activeUsers} active · ${stats.suspendedUsers} suspended`,
                  color: 'text-teal-600',
                },
                {
                  label: 'Estimated Monthly Revenue',
                  value: `৳${stats.mrr.toLocaleString()}`,
                  sub: `${stats.planCounts.enterprise} Enterprise · ${stats.planCounts.professional} Pro`,
                  color: 'text-amber-600',
                },
                {
                  label: 'Platform Clinical Data',
                  value: stats.doctorsCount,
                  sub: `${stats.appointmentsCount} bookings · ${stats.servicesCount} services`,
                  color: 'text-sky-600',
                },
              ].map((card) => (
                <div
                  key={card.label}
                  className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs"
                >
                  <p className="text-xs font-semibold text-slate-500">
                    {card.label}
                  </p>
                  <p className={`text-3xl font-extrabold mt-2 ${card.color}`}>
                    {card.value}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">{card.sub}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#0A1D37]">
                  Welcome, {user.name}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Manage hospital admins, staff permissions, SaaS subscription
                  plans, and organization limits from one centralized console.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('admins')}
                  className="px-4 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-bold"
                >
                  + Manage Admins
                </button>
                <Link
                  to="/admin?tab=pages"
                  className="px-4 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold"
                >
                  Edit Website Pages
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* MANAGE ADMINS */}
        {activeTab === 'admins' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveAdmin}
              className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#0A1D37]">
                  {editingAdminId ? 'Edit Admin Account' : 'Create Admin / Staff'}
                </h3>
                {editingAdminId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAdminId(null);
                      setAdminForm(EMPTY_ADMIN_FORM);
                    }}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Full Name"
                  value={adminForm.name}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, name: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                />
                <input
                  placeholder="Phone"
                  value={adminForm.phone}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, phone: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                />
              </div>

              <input
                type="email"
                required
                disabled={Boolean(editingAdminId)}
                placeholder="Email address"
                value={adminForm.email}
                onChange={(e) =>
                  setAdminForm({ ...adminForm, email: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-amber-500 outline-none disabled:bg-slate-100"
              />

              {!editingAdminId && (
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Password (min 6 characters)"
                  value={adminForm.password}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, password: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-amber-500 outline-none"
                />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={adminForm.role}
                  onChange={(e) =>
                    setAdminForm({
                      ...adminForm,
                      role: e.target.value as AdminRecord['role'],
                    })
                  }
                  className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="admin">Admin</option>
                  <option value="staff">Staff</option>
                  <option value="super_admin">Super Admin</option>
                </select>
                <select
                  value={adminForm.status}
                  onChange={(e) =>
                    setAdminForm({
                      ...adminForm,
                      status: e.target.value as 'active' | 'suspended',
                    })
                  }
                  className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
                <select
                  value={adminForm.tenantId}
                  onChange={(e) =>
                    setAdminForm({ ...adminForm, tenantId: e.target.value })
                  }
                  className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {tenants.map((t) => (
                    <option key={t.slug} value={t.slug}>
                      {t.nameEn}
                    </option>
                  ))}
                  {tenants.length === 0 && (
                    <option value="default">Default Hospital</option>
                  )}
                </select>
              </div>

              {adminForm.role === 'staff' && (
                <div className="space-y-2 p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[11px] font-bold text-slate-700">
                    Staff Module Permissions
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {Object.entries(PERMISSION_LABELS).map(([key, label]) => {
                      const checked = adminForm.permissions.includes(key);
                      return (
                        <label
                          key={key}
                          className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              const next = e.target.checked
                                ? [...adminForm.permissions, key]
                                : adminForm.permissions.filter((p) => p !== key);
                              setAdminForm({ ...adminForm, permissions: next });
                            }}
                          />
                          {label}
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <textarea
                rows={2}
                placeholder="Optional internal note"
                value={adminForm.notes}
                onChange={(e) =>
                  setAdminForm({ ...adminForm, notes: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />

              <button
                type="submit"
                disabled={savingAdmin}
                className="w-full py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {savingAdmin ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Plus className="w-3.5 h-3.5" />
                )}
                {editingAdminId ? 'Save Admin Changes' : 'Create Account'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {admins.map((adm) => {
                const isSelf = adm._id === user.userId;
                const isSuspended = adm.status === 'suspended';
                return (
                  <div
                    key={adm._id}
                    className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex flex-wrap items-start justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-bold text-sm text-[#0A1D37]">
                          {adm.name}
                        </p>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            adm.role === 'super_admin'
                              ? 'bg-amber-100 text-amber-800'
                              : adm.role === 'admin'
                                ? 'bg-teal-100 text-teal-800'
                                : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {adm.role}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            isSuspended
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {adm.status || 'active'}
                        </span>
                        {isSelf && (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                            YOU
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600">{adm.email}</p>
                      <p className="text-[11px] text-slate-400">
                        Org: <strong>{adm.tenantId || 'default'}</strong>
                        {adm.phone ? ` · ${adm.phone}` : ''}
                        {adm.lastLoginAt
                          ? ` · Last login: ${new Date(
                              adm.lastLoginAt
                            ).toLocaleString()}`
                          : ''}
                      </p>
                      {adm.role === 'staff' &&
                        Array.isArray(adm.permissions) &&
                        adm.permissions.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {adm.permissions.map((p) => (
                              <span
                                key={p}
                                className="px-2 py-0.5 rounded bg-slate-100 text-[10px] text-slate-600"
                              >
                                {PERMISSION_LABELS[p] || p}
                              </span>
                            ))}
                          </div>
                        )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        title="Edit"
                        onClick={() => {
                          setEditingAdminId(adm._id);
                          setAdminForm({
                            name: adm.name,
                            email: adm.email,
                            password: '',
                            phone: adm.phone || '',
                            role: adm.role,
                            status: adm.status || 'active',
                            tenantId: adm.tenantId || 'default',
                            permissions:
                              adm.permissions && adm.permissions.length > 0
                                ? adm.permissions
                                : Object.keys(PERMISSION_LABELS),
                            notes: adm.notes || '',
                          });
                        }}
                        className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Reset Password"
                        onClick={() => setResetTarget(adm)}
                        className="p-2 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                      </button>
                      {!isSelf && (
                        <>
                          <button
                            type="button"
                            title={isSuspended ? 'Activate' : 'Suspend'}
                            onClick={() => toggleAdminStatus(adm)}
                            className={`p-2 rounded-lg ${
                              isSuspended
                                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                                : 'bg-orange-50 hover:bg-orange-100 text-orange-700'
                            }`}
                          >
                            {isSuspended ? (
                              <UserCheck className="w-3.5 h-3.5" />
                            ) : (
                              <UserX className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            title="Delete"
                            onClick={() => handleDeleteAdmin(adm)}
                            className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TENANTS & PLANS */}
        {activeTab === 'tenants' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveTenant}
              className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#0A1D37]">
                  {editingTenantId
                    ? 'Edit SaaS Organization'
                    : 'Add SaaS Organization'}
                </h3>
                {editingTenantId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTenantId(null);
                      setTenantForm(EMPTY_TENANT_FORM);
                    }}
                    className="text-xs font-semibold text-slate-500"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <input
                required
                disabled={Boolean(editingTenantId)}
                placeholder="Organization Slug (e.g. city-hospital)"
                value={tenantForm.slug}
                onChange={(e) =>
                  setTenantForm({
                    ...tenantForm,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                  })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs disabled:bg-slate-100"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Name (বাংলা)"
                  value={tenantForm.nameBn}
                  onChange={(e) =>
                    setTenantForm({ ...tenantForm, nameBn: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  required
                  placeholder="Name (English)"
                  value={tenantForm.nameEn}
                  onChange={(e) =>
                    setTenantForm({ ...tenantForm, nameEn: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(['starter', 'professional', 'enterprise'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => applyPlanPreset(p)}
                    className={`py-2 rounded-xl text-[11px] font-bold uppercase border cursor-pointer ${
                      tenantForm.plan === p
                        ? 'bg-[#0A1D37] text-white border-[#0A1D37]'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <select
                  value={tenantForm.status}
                  onChange={(e) =>
                    setTenantForm({
                      ...tenantForm,
                      status: e.target.value as TenantRecord['status'],
                    })
                  }
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="active">Active</option>
                  <option value="trial">Trial</option>
                  <option value="suspended">Suspended</option>
                </select>
                <input
                  type="number"
                  min={0}
                  placeholder="Monthly Price (BDT)"
                  value={tenantForm.monthlyPrice}
                  onChange={(e) =>
                    setTenantForm({
                      ...tenantForm,
                      monthlyPrice: Number(e.target.value),
                    })
                  }
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Max Admins"
                  value={tenantForm.maxAdmins}
                  onChange={(e) =>
                    setTenantForm({
                      ...tenantForm,
                      maxAdmins: Number(e.target.value),
                    })
                  }
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Max Doctors"
                  value={tenantForm.maxDoctors}
                  onChange={(e) =>
                    setTenantForm({
                      ...tenantForm,
                      maxDoctors: Number(e.target.value),
                    })
                  }
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <input
                placeholder="Custom Domain (optional)"
                value={tenantForm.customDomain}
                onChange={(e) =>
                  setTenantForm({ ...tenantForm, customDomain: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs"
              />

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <p className="text-[11px] font-bold text-slate-700">
                  Enabled SaaS Features
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {Object.entries(tenantForm.features).map(([k, v]) => (
                    <label
                      key={k}
                      className="inline-flex items-center gap-1.5 text-[11px] text-slate-700"
                    >
                      <input
                        type="checkbox"
                        checked={v}
                        onChange={(e) =>
                          setTenantForm({
                            ...tenantForm,
                            features: {
                              ...tenantForm.features,
                              [k]: e.target.checked,
                            },
                          })
                        }
                      />
                      {k}
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={savingTenant}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {savingTenant && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {editingTenantId ? 'Update Organization' : 'Create Organization'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {tenants.map((t) => (
                <div
                  key={t._id}
                  className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-extrabold text-sm text-[#0A1D37]">
                          {t.nameEn}
                        </h4>
                        <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold uppercase">
                          {t.plan}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            t.status === 'active'
                              ? 'bg-emerald-100 text-emerald-700'
                              : t.status === 'trial'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          {t.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        slug: <code>{t.slug}</code>
                        {t.customDomain ? ` · ${t.customDomain}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTenantId(t._id);
                          setTenantForm({
                            slug: t.slug,
                            nameBn: t.nameBn,
                            nameEn: t.nameEn,
                            customDomain: t.customDomain || '',
                            plan: t.plan,
                            status: t.status,
                            maxAdmins: t.maxAdmins,
                            maxDoctors: t.maxDoctors,
                            monthlyPrice: t.monthlyPrice,
                            contactEmail: t.contactEmail || '',
                            contactPhone: t.contactPhone || '',
                            expiresAt: t.expiresAt
                              ? t.expiresAt.slice(0, 10)
                              : '',
                            features: t.features,
                            notes: t.notes || '',
                          });
                        }}
                        className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {t.slug !== 'default' && (
                        <button
                          type="button"
                          onClick={() => handleDeleteTenant(t)}
                          className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-slate-400">Admins: </span>
                      <strong>
                        {t.adminCount || 0} / {t.maxAdmins}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Max Doctors: </span>
                      <strong>{t.maxDoctors}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400">Price: </span>
                      <strong>৳{t.monthlyPrice}/mo</strong>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(t.features || {}).map(
                      ([k, enabled]) =>
                        enabled && (
                          <span
                            key={k}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold"
                          >
                            <CheckCircle2 className="w-3 h-3" /> {k}
                          </span>
                        )
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AUDIT LOGS */}
        {activeTab === 'audit' && (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-3 px-4 font-bold">Time</th>
                  <th className="py-3 px-4 font-bold">Actor</th>
                  <th className="py-3 px-4 font-bold">Action</th>
                  <th className="py-3 px-4 font-bold">Target</th>
                  <th className="py-3 px-4 font-bold">Tenant</th>
                  <th className="py-3 px-4 font-bold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#0A1D37]">
                      {log.actorEmail}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[10px]">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{log.targetLabel}</td>
                    <td className="py-3 px-4 text-slate-500">{log.tenantId}</td>
                    <td className="py-3 px-4 text-slate-600">{log.details}</td>
                  </tr>
                ))}
                {logs.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-slate-400"
                    >
                      No audit events recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
