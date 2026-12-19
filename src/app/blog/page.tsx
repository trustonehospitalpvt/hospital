import BlogPageClient from "@/components/BlogPageClient";
import { getBlogPosts } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await getBlogPosts();
  return <BlogPageClient posts={posts} />;
}
