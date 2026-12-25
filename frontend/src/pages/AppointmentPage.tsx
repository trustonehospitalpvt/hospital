import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AppointmentPageClient from '@/components/AppointmentPageClient';
import { apiFetch } from '@/lib/api';
import type { DoctorDTO } from '@/types/hospil';

export default function AppointmentPage() {
  const [searchParams] = useSearchParams();
  const [doctors, setDoctors] = useState<DoctorDTO[]>([]);

  useEffect(() => {
    let active = true;
    document.title = 'Book Appointment — Trust One Hospital (Pvt.)';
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

  return (
    <AppointmentPageClient
      doctors={doctors}
      initialDoctorId={searchParams.get('doctor') || undefined}
      initialDepartment={searchParams.get('department') || undefined}
      initialDate={searchParams.get('date') || undefined}
    />
  );
}
