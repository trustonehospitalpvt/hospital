import DoctorsPageClient from "@/components/DoctorsPageClient";
import { getDoctors } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function DoctorsPage() {
  const doctors = await getDoctors();
  return <DoctorsPageClient doctors={doctors} />;
}
