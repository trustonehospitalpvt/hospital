import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, PhoneCall } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useSiteContent } from '@/components/SiteContentProvider';
import { getCmsIcon } from '@/lib/icon-map';

export default function TermsPageClient() {
  const { content, pick } = useSiteContent();
  const page = content.termsPage;
  const b = content.branding;
  const telHref = `tel:${b.hotline.replace(/[^\d+]/g, '')}`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <section className="bg-[#0A1D37] text-white py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-teal-400">
            {pick(page.eyebrow)}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-2">
            {pick(page.title)}
          </h1>
          <p className="text-slate-300 mt-3 max-w-2xl text-sm sm:text-base">
            {pick(page.subtitle)}
          </p>
          <p className="text-xs text-slate-400 mt-4">{pick(page.lastUpdated)}</p>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 w-full space-y-6">
        {page.sections.map((sec, idx) => {
          const Icon = getCmsIcon(sec.icon);
          return (
            <section
              key={idx}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm flex items-start gap-4"
            >
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#1D6CF6] flex items-center justify-center shrink-0 mt-0.5">
                <Icon className="w-5 h-5" />
              </div>
              <div className="space-y-2">
                <h2 className="text-lg sm:text-xl font-bold text-[#0A1D37]">
                  {pick(sec.title)}
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {pick(sec.body)}
                </p>
              </div>
            </section>
          );
        })}

        <div className="rounded-3xl bg-[#0A1D37] text-white p-7 sm:p-9 space-y-5">
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold">{pick(page.contactTitle)}</h2>
            <p className="text-sm text-slate-300">{pick(page.contactDesc)}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <span>{pick(b.address)}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <PhoneCall className="w-4 h-4 text-teal-400 shrink-0" />
              <a href={telHref} className="hover:underline font-semibold">
                {b.hotline}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-teal-400 shrink-0" />
              <a href={`mailto:${b.email}`} className="hover:underline truncate">
                {b.email}
              </a>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/rules"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D6CF6] hover:bg-[#1557D6] text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>{pick(page.rulesCta)}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>{pick(page.contactCta)}</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
