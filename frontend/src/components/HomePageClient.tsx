import { Link } from 'react-router-dom';
import {
  Ambulance,
  ArrowRight,
  ArrowUp,
  CalendarCheck,
  CheckCircle2,
  PhoneCall,
  Quote,
  Star,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import HeroBanner from '@/components/HeroBanner';
import AppointmentForm from '@/components/AppointmentForm';
import LandingDoctorShowcase from '@/components/LandingDoctorShowcase';
import LandingFaq from '@/components/LandingFaq';
import { useLanguage } from '@/components/LanguageProvider';
import { useSiteContent } from '@/components/SiteContentProvider';
import { getCmsIcon } from '@/lib/icon-map';
import type {
  BlogPostDTO,
  DoctorDTO,
  HeroSlideDTO,
  ServiceDTO,
} from '@/types/hospil';

const HIGHLIGHT_STYLES = [
  { bg: 'bg-[#FBF6EE]', iconBg: 'bg-amber-100 text-amber-700' },
  { bg: 'bg-[#EDF8F4]', iconBg: 'bg-emerald-100 text-emerald-700' },
  { bg: 'bg-[#F2F0FA]', iconBg: 'bg-indigo-100 text-indigo-700' },
  { bg: 'bg-[#EEF4FF]', iconBg: 'bg-blue-100 text-[#1D6CF6]' },
];

const PATIENT_AVATARS = [
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80',
  'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=120&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
];

export default function HomePageClient({
  doctors,
  services,
  posts,
  slides,
}: {
  doctors: DoctorDTO[];
  services: ServiceDTO[];
  posts: BlogPostDTO[];
  slides: HeroSlideDTO[];
}) {
  const { lang, t, formatNum, deptLabel } = useLanguage();
  const { content, pick } = useSiteContent();
  const home = content.home;
  const b = content.branding;
  const uniqueDepartmentsCount = new Set(doctors.map((d) => d.department)).size;
  const telHref = `tel:${b.hotline.replace(/[^\d+]/g, '')}`;

  return (
    <div id="top" className="min-h-screen flex flex-col bg-white">
      <Navbar />

      {/* SECTION 1: HERO BANNER */}
      <HeroBanner doctors={doctors} slides={slides} />

      {/* QUICK HIGHLIGHTS STRIP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4 w-full">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {home.quickHighlights.map((item, idx) => {
            const Icon = getCmsIcon(item.icon);
            const style = HIGHLIGHT_STYLES[idx % HIGHLIGHT_STYLES.length];
            return (
              <div
                key={idx}
                className={`${style.bg} rounded-2xl p-6 border border-black/5 flex items-start gap-4 transition-transform hover:-translate-y-0.5`}
              >
                <div
                  className={`w-11 h-11 rounded-xl ${style.iconBg} flex items-center justify-center shrink-0`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#1E293B]">
                    {pick(item.title)}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {pick(item.desc)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: ABOUT US */}
      <section id="about" className="py-18 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden aspect-[4/4.4] bg-slate-100 shadow-lg">
                <img
                  src={home.about.imageUrl}
                  alt={pick(b.name)}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />

                <div className="absolute bottom-5 left-5 bg-[#1D6CF6] text-white rounded-2xl px-6 py-5 shadow-2xl shadow-blue-900/30 max-w-[220px]">
                  <p className="text-xs text-blue-100 leading-snug font-medium">
                    {pick(home.about.ratingLabel)}
                  </p>
                  <p className="text-4xl font-extrabold tracking-tight mt-2">
                    {pick(home.about.ratingScore)}
                  </p>
                  <div className="flex items-center gap-1 mt-2 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-4 h-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
                {pick(home.about.eyebrow)}
              </p>

              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-[#1E293B] leading-[1.18] mt-2.5">
                {pick(home.about.headingLine1)}
                <br />
                {pick(home.about.headingLine2)}
              </h2>

              <div className="mt-6 rounded-lg bg-[#DBEAFE] px-5 py-3.5 text-[#1E293B] font-semibold text-sm sm:text-base">
                {pick(home.about.quote)}
              </div>

              <div className="mt-6 lg:pl-14 space-y-7">
                <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed max-w-xl">
                  {pick(home.about.description)}
                </p>

                <div className="flex flex-wrap items-center gap-6">
                  <Link
                    to="/doctors"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 hover:border-[#1D6CF6] hover:text-[#1D6CF6] text-[#1E293B] font-semibold text-sm transition-colors"
                  >
                    <span>{pick(home.about.ctaLabel)}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2.5">
                      {PATIENT_AVATARS.map((src, idx) => (
                        <div
                          key={idx}
                          className="relative w-10 h-10 rounded-full overflow-hidden ring-2 ring-white bg-slate-200"
                        >
                          <img
                            src={src}
                            alt={t('সন্তুষ্ট রোগী', 'Satisfied patient')}
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                    <span className="text-xs sm:text-sm font-medium text-slate-500">
                      {pick(home.about.trustLabel)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-10 sm:gap-16 pt-2">
                  <div>
                    <p className="text-4xl sm:text-5xl font-extrabold text-[#1D6CF6]">
                      {pick(home.about.stat1Value)}
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1.5">
                      {pick(home.about.stat1Label)}
                    </p>
                  </div>

                  <div className="h-14 w-px bg-slate-200" />

                  <div>
                    <p className="text-4xl sm:text-5xl font-extrabold text-[#1D6CF6]">
                      {formatNum(doctors.length)}+
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1.5">
                      {pick(home.about.stat2Label)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CLINICAL COUNTERS STRIP */}
      <section className="bg-[#0A1D37] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {home.counters.map((stat, idx) => {
              const Icon = getCmsIcon(stat.icon);
              const rawVal = pick(stat.value);
              const value =
                rawVal ||
                (idx === 0
                  ? `${formatNum(doctors.length)}+`
                  : idx === 1
                    ? `${formatNum(uniqueDepartmentsCount)}+`
                    : '');
              return (
                <div
                  key={idx}
                  className="rounded-3xl bg-white/5 border border-white/10 p-6 flex items-center gap-4"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#1D6CF6]/25 text-blue-300 flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-2xl sm:text-3xl font-extrabold text-white">
                      {value}
                    </p>
                    <p className="text-xs font-semibold text-blue-300 mt-0.5">
                      {pick(stat.label)}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {pick(stat.sub)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SPECIALIST DOCTORS DIRECTORY SHOWCASE */}
      <section className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
              {pick(home.doctorsSection.eyebrow)}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] mt-2">
              {pick(home.doctorsSection.title)}
            </h2>
            <p className="text-sm text-slate-600 mt-2 max-w-2xl">
              {pick(home.doctorsSection.subtitle)}
            </p>
          </div>
          <Link
            to="/doctors"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-50 hover:bg-[#1D6CF6] text-[#1D6CF6] hover:text-white text-sm font-semibold transition-colors shrink-0"
          >
            <span>
              {pick(home.doctorsSection.ctaLabel)} ({formatNum(doctors.length)})
            </span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <LandingDoctorShowcase doctors={doctors} />
      </section>

      {/* 3-STEP BOOKING & SMS PROCESS */}
      <section className="py-20 bg-[#F4F8FF] border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
              {pick(home.processSection.eyebrow)}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] mt-2">
              {pick(home.processSection.title)}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {home.processSection.steps.map((item, idx) => {
              const Icon = getCmsIcon(item.icon);
              return (
                <div
                  key={idx}
                  className="relative bg-white rounded-3xl p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all"
                >
                  <span className="absolute top-6 right-7 text-4xl font-black text-blue-50 select-none">
                    {lang === 'bn' ? item.stepBn : item.stepEn}
                  </span>
                  <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#1D6CF6] flex items-center justify-center mb-5">
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1E293B]">
                    {pick(item.title)}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {pick(item.desc)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SPECIALIZED MEDICAL SERVICES */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
              {pick(home.servicesSection.eyebrow)}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] mt-2">
              {pick(home.servicesSection.title)}
            </h2>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D6CF6] hover:text-[#1557D6]"
          >
            <span>{pick(home.servicesSection.ctaLabel)}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {services.slice(0, 6).map((svc) => (
            <div
              key={svc._id}
              className="group bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
            >
              <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
                <img
                  src={svc.imageUrl}
                  alt={svc.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-white/95 text-xs font-semibold text-[#1D6CF6]">
                  {deptLabel(svc.department)}
                </div>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <h3 className="text-lg font-bold text-[#1E293B] group-hover:text-[#1D6CF6] transition-colors">
                  {svc.title}
                </h3>
                <p className="text-sm text-slate-600 mt-2 flex-1">
                  {svc.shortDescription}
                </p>
                <ul className="mt-4 space-y-1.5">
                  {svc.features.slice(0, 3).map((feat) => (
                    <li
                      key={feat}
                      className="text-xs text-slate-600 flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1D6CF6] shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  to={`/appointment?department=${encodeURIComponent(
                    svc.department
                  )}`}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#1D6CF6] hover:text-[#1557D6]"
                >
                  <span>{t('অ্যাপয়েন্টমেন্ট নিন', 'Book Appointment')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE US + DIRECT INSTANT-SMS APPOINTMENT FORM */}
      <section className="py-20 bg-[#F4F8FF] border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
                {pick(home.whyChooseUs.eyebrow)}
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] leading-tight">
                {pick(home.whyChooseUs.title)}
              </h2>
              <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                {pick(home.whyChooseUs.description)}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {home.whyChooseUs.cards.map((item, idx) => {
                  const Icon = getCmsIcon(item.icon);
                  return (
                    <div
                      key={idx}
                      className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs"
                    >
                      <Icon className="w-6 h-6 text-[#1D6CF6] mb-3" />
                      <h4 className="font-bold text-sm text-[#1E293B]">
                        {pick(item.title)}
                      </h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {pick(item.desc)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div id="appointment" className="lg:col-span-6">
              <AppointmentForm doctors={doctors} />
            </div>
          </div>
        </div>
      </section>

      {/* PATIENT TESTIMONIALS */}
      <section className="py-20 bg-[#0A1D37] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold tracking-widest text-blue-400">
              {pick(home.testimonialsSection.eyebrow)}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold mt-2">
              {pick(home.testimonialsSection.title)}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {home.testimonialsSection.items.map((item, idx) => (
              <div
                key={idx}
                className="bg-white/5 border border-white/10 rounded-3xl p-7 space-y-4 flex flex-col"
              >
                <div className="flex items-center justify-between">
                  <Quote className="w-8 h-8 text-blue-400/70" />
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: item.rating || 5 }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed flex-1">
                  “{pick(item.quote)}”
                </p>
                <div className="pt-3 border-t border-white/10">
                  <p className="font-bold text-sm text-white">
                    {pick(item.name)}
                  </p>
                  <p className="text-xs text-blue-300">{pick(item.role)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-20 bg-[#F8FAFF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
                {pick(home.faqSection.eyebrow)}
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] leading-tight">
                {pick(home.faqSection.title)}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {pick(home.faqSection.description)}
              </p>

              <div className="rounded-3xl bg-[#0A1D37] text-white p-6 space-y-3">
                <p className="text-xs font-bold tracking-wider text-blue-400">
                  {pick(home.faqSection.callEyebrow)}
                </p>
                <p className="text-lg font-extrabold">{pick(b.name)}</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {pick(b.address)}
                </p>
                <a
                  href={telHref}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D6CF6] hover:bg-[#1557D6] text-white font-bold text-xs transition-colors"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>
                    {pick(home.faqSection.callBtnLabel)}: {b.hotline}
                  </span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <LandingFaq />
            </div>
          </div>
        </div>
      </section>

      {/* LATEST HEALTH BLOG */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-bold tracking-widest text-[#1D6CF6]">
              {pick(home.blogSection.eyebrow)}
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B] mt-2">
              {pick(home.blogSection.title)}
            </h2>
          </div>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D6CF6] hover:text-[#1557D6]"
          >
            <span>{pick(home.blogSection.ctaLabel)}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {posts.slice(0, 3).map((post) => (
            <article
              key={post._id}
              className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-lg transition-all flex flex-col"
            >
              <div className="relative h-48 w-full bg-slate-100">
                <img
                  src={post.imageUrl}
                  alt={post.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-xs font-semibold text-[#1D6CF6]">
                  {deptLabel(post.category)}
                </span>
              </div>
              <div className="p-6 flex flex-col flex-1">
                <p className="text-xs text-slate-400">
                  {t('লিখেছেন:', 'By:')} {post.author} · {post.readTime}
                </p>
                <h3 className="text-lg font-bold text-[#1E293B] mt-2">
                  {post.title}
                </h3>
                <p className="text-sm text-slate-600 mt-2 line-clamp-3 flex-1">
                  {post.excerpt}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* PRE-FOOTER EMERGENCY CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 w-full">
        <div className="rounded-[2rem] bg-gradient-to-r from-[#0A1D37] via-[#133875] to-[#1D6CF6] text-white p-8 sm:p-12 shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-blue-200">
              <Ambulance className="w-4 h-4" />
              {pick(home.ctaBanner.eyebrow)}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              {pick(home.ctaBanner.title)}
            </h2>
            <p className="text-sm text-blue-100">
              {pick(home.ctaBanner.subtitle)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="#appointment"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white hover:bg-blue-50 text-[#1D6CF6] font-bold text-sm transition-colors"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{pick(home.ctaBanner.primaryBtn)}</span>
            </a>
            <a
              href={telHref}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold text-sm border border-white/25 transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span>{b.hotline}</span>
            </a>
          </div>
        </div>
      </section>

      <a
        href="#top"
        aria-label={t('উপরে যান', 'Back to top')}
        className="fixed bottom-20 right-5 z-40 w-11 h-11 rounded-full bg-[#0A1D37]/90 hover:bg-[#1D6CF6] text-white shadow-lg flex items-center justify-center transition-all"
      >
        <ArrowUp className="w-5 h-5" />
      </a>

      <Footer />
    </div>
  );
}
