import { useEffect, useState } from 'react';
import DoctorsPageClient from '@/components/DoctorsPageClient';
import { apiFetch } from '@/lib/api';
import type { DoctorDTO } from '@/types/hospil';

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<DoctorDTO[]>([]);

  useEffect(() => {
    let active = true;
    document.title = 'Specialist Doctors — Trust One Hospital (Pvt.)';
    apiFetch('/api/doctors', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.ok) {
          setDoctors(json.doctors || []);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return <DoctorsPageClient doctors={doctors} />;
}
