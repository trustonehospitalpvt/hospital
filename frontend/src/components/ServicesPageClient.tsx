import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/components/LanguageProvider';
import { useSiteContent } from '@/components/SiteContentProvider';
import type { ServiceDTO } from '@/types/hospil';

export default function ServicesPageClient({
  services,
}: {
  services: ServiceDTO[];
}) {
  const { deptLabel } = useLanguage();
  const { content, pick } = useSiteContent();
  const page = content.servicesPage;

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
          {services.map((svc) => (
            <article
              key={svc._id}
              className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all flex flex-col"
            >
              <div className="relative h-56 w-full bg-slate-100">
                <img
                  src={svc.imageUrl}
                  alt={svc.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 text-xs font-bold text-[#0A1D37]">
                  {deptLabel(svc.department)}
                </div>
                <div className="absolute bottom-4 right-4 px-3 py-1 rounded-full bg-teal-600 text-white text-xs font-semibold">
                  {svc.priceRange}
                </div>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <h2 className="text-xl font-bold text-[#0A1D37]">{svc.title}</h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {svc.description}
                </p>

                <ul className="mt-5 space-y-2 flex-1">
                  {svc.features.map((f) => (
                    <li
                      key={f}
                      className="text-xs font-medium text-slate-700 flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to={`/appointment?department=${encodeURIComponent(
                    svc.department
                  )}`}
                  className="mt-6 w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>{pick(page.bookCta)}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
