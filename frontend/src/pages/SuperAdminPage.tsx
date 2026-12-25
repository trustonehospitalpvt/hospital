import { useEffect, useState } from 'react';
import SuperAdminDashboard from '@/components/SuperAdminDashboard';
import { apiFetch } from '@/lib/api';

interface SessionUser {
  userId: string;
  email: string;
  name: string;
  role: string;
  tenantId?: string;
}

export default function SuperAdminPage() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    document.title = 'Super Admin Portal — Trust One SaaS';
    apiFetch('/api/auth/me', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.authenticated && json?.user) {
          setUser(json.user);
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
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-300 text-sm font-medium">
        Checking Super Admin session...
      </div>
    );
  }

  return <SuperAdminDashboard initialUser={user} />;
}
