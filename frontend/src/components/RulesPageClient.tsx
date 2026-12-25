import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/components/LanguageProvider';
import { useSiteContent } from '@/components/SiteContentProvider';
import { getCmsIcon } from '@/lib/icon-map';

const RULE_COLORS = [
  'bg-blue-50 text-[#1D6CF6]',
  'bg-emerald-50 text-emerald-700',
  'bg-rose-50 text-rose-600',
  'bg-teal-50 text-teal-700',
  'bg-indigo-50 text-indigo-700',
  'bg-amber-50 text-amber-700',
  'bg-sky-50 text-sky-700',
  'bg-slate-100 text-slate-700',
];

export default function RulesPageClient() {
  const { lang } = useLanguage();
  const { content, pick } = useSiteContent();
  const page = content.rulesPage;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <section className="bg-[#0A1D37] text-white py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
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

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 w-full space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {page.rules.map((rule, idx) => {
            const Icon = getCmsIcon(rule.icon);
            const color = RULE_COLORS[idx % RULE_COLORS.length];
            const points = lang === 'bn' ? rule.pointsBn : rule.pointsEn;
            return (
              <section
                key={idx}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-100 shadow-sm space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-2xl ${color} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-bold text-[#0A1D37]">
                    {pick(rule.title)}
                  </h2>
                </div>

                <ul className="space-y-2.5">
                  {points.map((point, pIdx) => (
                    <li
                      key={pIdx}
                      className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <div className="rounded-3xl bg-amber-50 border border-amber-200 p-6 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-[#0A1D37] text-base">
                {pick(page.bottomNoticeTitle)}
              </h3>
              <p className="text-sm text-slate-700 mt-0.5">
                {pick(page.bottomNoticeDesc)}
              </p>
            </div>
          </div>

          <Link
            to="/terms"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0A1D37] hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold shrink-0 transition-colors"
          >
            <span>{pick(page.bottomCta)}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
