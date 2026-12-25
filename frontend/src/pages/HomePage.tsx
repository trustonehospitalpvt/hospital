import { useEffect, useState } from 'react';
import HomePageClient from '@/components/HomePageClient';
import { apiFetch } from '@/lib/api';
import type {
  BlogPostDTO,
  DoctorDTO,
  HeroSlideDTO,
  ServiceDTO,
} from '@/types/hospil';

export default function HomePage() {
  const [data, setData] = useState<{
    doctors: DoctorDTO[];
    services: ServiceDTO[];
    posts: BlogPostDTO[];
    slides: HeroSlideDTO[];
  }>({ doctors: [], services: [], posts: [], slides: [] });

  useEffect(() => {
    let active = true;
    document.title =
      'Trust One Hospital (Pvt.) — Specialist Doctors & Online Appointment';
    apiFetch('/api/public/home', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.ok) {
          setData({
            doctors: json.doctors || [],
            services: json.services || [],
            posts: json.posts || [],
            slides: json.slides || [],
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <HomePageClient
      doctors={data.doctors}
      services={data.services}
      posts={data.posts}
      slides={data.slides}
    />
  );
}
