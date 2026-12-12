import AdminDashboard from "@/components/AdminDashboard";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  return <AdminDashboard initialUser={user} />;
}
