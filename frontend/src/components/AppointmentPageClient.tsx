import { Clock, PhoneCall, ShieldCheck } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AppointmentForm from '@/components/AppointmentForm';
import { useSiteContent } from '@/components/SiteContentProvider';
import type { DoctorDTO } from '@/types/hospil';

export default function AppointmentPageClient({
  doctors,
  initialDoctorId,
  initialDepartment,
  initialDate,
}: {
  doctors: DoctorDTO[];
  initialDoctorId?: string;
  initialDepartment?: string;
  initialDate?: string;
}) {
  const { content, pick } = useSiteContent();
  const page = content.appointmentPage;
  const b = content.branding;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <section className="bg-[#0A1D37] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold tracking-widest text-blue-400">
            {pick(page.eyebrow)}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-2">
            {pick(page.title)}
          </h1>
          <p className="text-slate-300 mt-2 max-w-2xl text-sm sm:text-base">
            {pick(page.subtitle)}
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7">
            <AppointmentForm
              doctors={doctors}
              initialDoctorId={initialDoctorId}
              initialDepartment={initialDepartment}
              initialDate={initialDate}
            />
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-[#0A1D37]">
                {pick(page.emergencyTitle)}
              </h3>
              <p className="text-sm text-slate-600">{pick(page.emergencyDesc)}</p>
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-teal-50 text-teal-900">
                <PhoneCall className="w-5 h-5 text-teal-600" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                    {pick(page.emergencyLabel)}
                  </p>
                  <p className="font-bold text-base">{b.hotline}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-[#0A1D37] font-bold">
                <Clock className="w-5 h-5 text-teal-600" />
                <span>{pick(page.clinicHoursTitle)}</span>
              </div>
              <div className="text-sm text-slate-600 space-y-1.5">
                {page.clinicHoursRows.map((row, idx) => (
                  <div key={idx} className="flex justify-between gap-3">
                    <span>{pick(row.day)}</span>
                    <span
                      className={`font-semibold ${
                        row.highlight ? 'text-teal-700' : 'text-slate-900'
                      }`}
                    >
                      {pick(row.time)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#0A1D37] text-white rounded-3xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-teal-400 font-semibold text-sm">
                <ShieldCheck className="w-5 h-5" />
                <span>{pick(page.privacyTitle)}</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {pick(page.privacyDesc)}
              </p>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
