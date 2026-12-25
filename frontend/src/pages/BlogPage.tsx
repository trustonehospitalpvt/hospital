import { useEffect, useState } from 'react';
import BlogPageClient from '@/components/BlogPageClient';
import { apiFetch } from '@/lib/api';
import type { BlogPostDTO } from '@/types/hospil';

export default function BlogPage() {
  const [posts, setPosts] = useState<BlogPostDTO[]>([]);

  useEffect(() => {
    let active = true;
    document.title = 'Health Blog — Trust One Hospital (Pvt.)';
    apiFetch('/api/blog', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.ok) {
          setPosts(json.posts || []);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return <BlogPageClient posts={posts} />;
}
