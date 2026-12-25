import { useEffect, useState } from 'react';
import AdminDashboard from '@/components/AdminDashboard';
import { apiFetch } from '@/lib/api';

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

export default function AdminPage() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [tenant, setTenant] = useState<TenantSummary | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    document.title = 'Admin Dashboard — Trust One Hospital (Pvt.)';
    apiFetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.authenticated && json?.user) {
          setUser(json.user);
          setTenant(json.tenant || null);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 text-sm font-medium">
        Checking session...
      </div>
    );
  }

  return <AdminDashboard initialUser={user} initialTenant={tenant} />;
}
