import { Clock, Mail, MapPin, PhoneCall } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ContactForm from '@/components/ContactForm';
import { useSiteContent } from '@/components/SiteContentProvider';

export default function ContactPageClient() {
  const { content, pick } = useSiteContent();
  const page = content.contactPage;
  const b = content.branding;

  const cards = [
    {
      icon: PhoneCall,
      title: pick(page.hotlineTitle),
      line1: b.intlPhone,
      line2: pick(page.hotlineSub),
    },
    {
      icon: MapPin,
      title: pick(page.campusTitle),
      line1: pick(b.address),
      line2: b.plusCode,
      href: b.googleMapsUrl,
      cta: pick(page.mapCta),
    },
    {
      icon: Mail,
      title: pick(page.emailTitle),
      line1: b.email,
      line2: b.website,
    },
    {
      icon: Clock,
      title: pick(page.hoursTitle),
      line1: pick(b.hours),
      line2: pick(page.emergencyHoursNote),
    },
  ];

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
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            {cards.map((item, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                  <item.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-[#0A1D37]">
                    {item.title}
                  </h3>
                  <p className="text-sm font-semibold text-slate-800 mt-0.5">
                    {item.line1}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">{item.line2}</p>
                  {item.href && (
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 mt-2 text-xs font-bold text-[#1D6CF6] hover:underline"
                    >
                      {item.cta} →
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
