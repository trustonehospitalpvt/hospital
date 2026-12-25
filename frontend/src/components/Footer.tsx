import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, PhoneCall, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/components/LanguageProvider';
import { useSiteContent } from '@/components/SiteContentProvider';

export default function Footer() {
  const { t, formatNum } = useLanguage();
  const { content, pick } = useSiteContent();
  const b = content.branding;
  const telHref = `tel:${b.hotline.replace(/[^\d+]/g, '')}`;

  return (
    <footer className="bg-[#0A1D37] text-slate-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <Link
              to="/"
              className="inline-flex items-center bg-white rounded-xl px-3 py-2 shadow-sm hover:opacity-95 transition-opacity"
            >
              <img
                src={b.logoUrl || '/logo.png'}
                alt={pick(b.name)}
                width={936}
                height={156}
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              {pick(b.footerDescription)}
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-blue-300">
              <ShieldCheck className="w-4 h-4" />
              <span>{pick(b.footerBadge)}</span>
            </div>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">
              {t('দ্রুত লিংক', 'Quick Links')}
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/#about" className="hover:text-blue-400 transition-colors">
                  {t('আমাদের সম্পর্কে', 'About Us')}
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-blue-400 transition-colors">
                  {t('চিকিৎসা সেবাসমূহ', 'Medical Services')}
                </Link>
              </li>
              <li>
                <Link to="/doctors" className="hover:text-blue-400 transition-colors">
                  {t('বিশেষজ্ঞ চিকিৎসকবৃন্দ', 'Specialist Doctors')}
                </Link>
              </li>
              <li>
                <Link to="/appointment" className="hover:text-blue-400 transition-colors">
                  {t('অ্যাপয়েন্টমেন্ট বুক করুন', 'Book Appointment')}
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-blue-400 transition-colors">
                  {t('স্বাস্থ্য ব্লগ', 'Health Blog')}
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-blue-400 transition-colors">
                  {t('শর্তাবলী (Terms)', 'Terms & Conditions')}
                </Link>
              </li>
              <li>
                <Link to="/rules" className="hover:text-blue-400 transition-colors">
                  {t('নিয়মাবলী (Rules)', 'Rules & Regulations')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">
              {t('প্রধান বিভাগসমূহ', 'Key Departments')}
            </h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              {b.footerDepartments.map((dept, i) => (
                <li key={i}>{pick(dept)}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-4">
              {t('জরুরি ও যোগাযোগ', 'Emergency & Contact')}
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <a
                  href={b.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors underline-offset-2 hover:underline"
                >
                  {pick(b.address)}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <PhoneCall className="w-4 h-4 text-blue-400 shrink-0" />
                <a href={telHref} className="hover:text-white transition-colors">
                  {b.hotline}{' '}
                  {t('(অ্যাপয়েন্টমেন্ট ও হটলাইন)', '(Appointment & Hotline)')}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <span>{b.email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-blue-400 shrink-0" />
                <span>{pick(b.hours)}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {formatNum(new Date().getFullYear())} {pick(b.name)},{' '}
            {pick(b.shortLocation)}
            {t('। সর্বস্বত্ব সংরক্ষিত।', '. All rights reserved.')}
          </p>
          <p className="flex flex-wrap items-center gap-2">
            <span>
              {t('ওয়েবসাইট:', 'Website:')} {b.website}
            </span>
            {b.developerName && (
              <>
                <span>·</span>
                <span>
                  Developed by{' '}
                  <a
                    href={b.developerUrl || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-white font-semibold underline-offset-2 hover:underline transition-colors"
                  >
                    {b.developerName}
                  </a>
                </span>
              </>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
}
