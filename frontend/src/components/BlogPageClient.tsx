import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/components/LanguageProvider';
import { useSiteContent } from '@/components/SiteContentProvider';
import type { BlogPostDTO } from '@/types/hospil';

export default function BlogPageClient({ posts }: { posts: BlogPostDTO[] }) {
  const { t, deptLabel } = useLanguage();
  const { content, pick } = useSiteContent();
  const page = content.blogPage;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <section className="bg-[#0A1D37] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-teal-400">
            {pick(page.eyebrow)}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-2">
            {pick(page.title)}
          </h1>
          <p className="text-slate-300 mt-3 max-w-2xl text-sm sm:text-base">
            {pick(page.subtitle)}
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post) => (
            <article
              key={post._id}
              className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all flex flex-col"
            >
              <div className="relative h-56 w-full bg-slate-100">
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 text-xs font-bold text-teal-700">
                  {deptLabel(post.category)}
                </span>
              </div>
              <div className="p-6 flex flex-col flex-1 space-y-3">
                <p className="text-xs font-medium text-slate-400">
                  {t('লিখেছেন:', 'By:')} {post.author} · {post.readTime}
                </p>
                <h2 className="text-xl font-bold text-[#0A1D37]">{post.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {post.content}
                </p>
              </div>
            </article>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
