import HomePageClient from "@/components/HomePageClient";
import { getPublicHomeData } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { doctors, services, posts, slides } = await getPublicHomeData();
  return (
    <HomePageClient
      doctors={doctors}
      services={services}
      posts={posts}
      slides={slides}
    />
  );
}
