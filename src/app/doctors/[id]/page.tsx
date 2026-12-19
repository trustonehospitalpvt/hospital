import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DoctorDetailClient from "@/components/DoctorDetailClient";
import { getDoctorById, getDoctors } from "@/lib/data";
import { HOSPITAL_INFO } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const doctor = await getDoctorById(id);

  if (!doctor) {
    return {
      title: "Doctor Not Found — Trust One Hospital (Pvt.)",
    };
  }

  return {
    title: `${doctor.name} — ${doctor.specialty} | Trust One Hospital (Pvt.)`,
    description: `${doctor.name} (${doctor.qualification}) — ${doctor.specialty}। চেম্বার: ${HOSPITAL_INFO.name}, মাইজদী, নোয়াখালী। অ্যাপয়েন্টমেন্ট: ${doctor.phone}`,
  };
}

export default async function DoctorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [doctor, allDoctors] = await Promise.all([
    getDoctorById(id),
    getDoctors(),
  ]);

  if (!doctor) {
    notFound();
  }

  return <DoctorDetailClient doctor={doctor} allDoctors={allDoctors} />;
}
