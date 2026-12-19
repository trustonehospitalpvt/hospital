import ServicesPageClient from "@/components/ServicesPageClient";
import { getServices } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const services = await getServices();
  return <ServicesPageClient services={services} />;
}
