import AppointmentPageClient from "@/components/AppointmentPageClient";
import { getDoctors } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AppointmentPage({
  searchParams,
}: {
  searchParams: Promise<{ doctor?: string; department?: string; date?: string }>;
}) {
  const [doctors, query] = await Promise.all([getDoctors(), searchParams]);

  return (
    <AppointmentPageClient
      doctors={doctors}
      initialDoctorId={query.doctor}
      initialDepartment={query.department}
      initialDate={query.date}
    />
  );
}
