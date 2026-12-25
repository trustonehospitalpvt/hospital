import { useEffect, useState } from 'react';
import ServicesPageClient from '@/components/ServicesPageClient';
import { apiFetch } from '@/lib/api';
import type { ServiceDTO } from '@/types/hospil';

export default function ServicesPage() {
  const [services, setServices] = useState<ServiceDTO[]>([]);

  useEffect(() => {
    let active = true;
    document.title = 'Services — Trust One Hospital (Pvt.)';
    apiFetch('/api/services', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.ok) {
          setServices(json.services || []);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return <ServicesPageClient services={services} />;
}
