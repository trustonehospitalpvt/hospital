import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import DoctorDetailClient from '@/components/DoctorDetailClient';
import { apiFetch } from '@/lib/api';
import type { DoctorDTO } from '@/types/hospil';

export default function DoctorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [doctor, setDoctor] = useState<DoctorDTO | null>(null);
  const [allDoctors, setAllDoctors] = useState<DoctorDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    Promise.all([
      apiFetch(`/api/doctors/${encodeURIComponent(id)}`, { cache: 'no-store' }),
      apiFetch('/api/doctors', { cache: 'no-store' }),
    ])
      .then(async ([docRes, listRes]) => {
        if (!active) return;
        const docJson = docRes.ok ? await docRes.json() : null;
        const listJson = listRes.ok ? await listRes.json() : null;
        const found: DoctorDTO | null = docJson?.doctor || null;
        setDoctor(found);
        setAllDoctors(listJson?.doctors || []);
        document.title = found
          ? `${found.name} — ${found.specialty} | Trust One Hospital (Pvt.)`
          : 'Doctor Not Found — Trust One Hospital (Pvt.)';
      })
      .catch(() => {
        if (active) setDoctor(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 text-sm font-medium">
        Loading doctor profile...
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center gap-4">
        <h1 className="text-2xl font-bold text-[#0A1D37]">Doctor Not Found</h1>
        <p className="text-slate-600 text-sm">
          The specialist profile you requested could not be found.
        </p>
        <Link
          to="/doctors"
          className="px-5 py-2.5 rounded-full bg-[#1D6CF6] text-white text-sm font-semibold hover:bg-[#1557D6] transition-colors"
        >
          Back to Doctors
        </Link>
      </div>
    );
  }

  return <DoctorDetailClient doctor={doctor} allDoctors={allDoctors} />;
}
