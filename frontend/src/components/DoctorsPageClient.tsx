import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import DoctorDirectory from '@/components/DoctorDirectory';
import { useSiteContent } from '@/components/SiteContentProvider';
import type { DoctorDTO } from '@/types/hospil';

export default function DoctorsPageClient({
  doctors,
}: {
  doctors: DoctorDTO[];
}) {
  const { content, pick } = useSiteContent();
  const page = content.doctorsPage;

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
        <DoctorDirectory doctors={doctors} />
      </main>

      <Footer />
    </div>
  );
}
