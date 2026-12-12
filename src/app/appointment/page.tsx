import { Clock, PhoneCall, ShieldCheck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AppointmentForm from "@/components/AppointmentForm";
import { getDoctors } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AppointmentPage({
  searchParams,
}: {
  searchParams: Promise<{ doctor?: string; department?: string; date?: string }>;
}) {
  const [doctors, query] = await Promise.all([getDoctors(), searchParams]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <section className="bg-[#0A1D37] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold tracking-widest text-blue-400">
            অনলাইন অ্যাপয়েন্টমেন্ট · ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ)
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-2">
            অ্যাপয়েন্টমেন্ট বুক করুন
          </h1>
          <p className="text-slate-300 mt-2 max-w-2xl text-sm sm:text-base">
            মাত্র ১ মিনিটে আপনার পছন্দের বিশেষজ্ঞ চিকিৎসকের সিরিয়াল দিন। বুকিং
            করলেই ডাক্তারের নাম, তারিখ, সময় ও সিরিয়াল কোডসহ SMS চলে যাবে।
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7">
            <AppointmentForm
              doctors={doctors}
              initialDoctorId={query.doctor}
              initialDepartment={query.department}
              initialDate={query.date}
            />
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-[#0A1D37]">
                Need Immediate Assistance?
              </h3>
              <p className="text-sm text-slate-600">
                For emergency trauma, chest pain, or acute pediatric care, call
                our 24/7 dispatch line or visit the Emergency Wing directly.
              </p>
              <div className="flex items-center gap-3 p-4 rounded-2xl bg-teal-50 text-teal-900">
                <PhoneCall className="w-5 h-5 text-teal-600" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                    24/7 Emergency Hotline
                  </p>
                  <p className="font-bold text-base">01895-613801</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-[#0A1D37] font-bold">
                <Clock className="w-5 h-5 text-teal-600" />
                <span>Clinic Hours</span>
              </div>
              <div className="text-sm text-slate-600 space-y-1.5">
                <div className="flex justify-between">
                  <span>Saturday – Thursday</span>
                  <span className="font-semibold text-slate-900">
                    8:00 AM – 10:00 PM
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Friday OPD</span>
                  <span className="font-semibold text-slate-900">
                    9:00 AM – 5:00 PM
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Emergency &amp; ICU</span>
                  <span className="font-semibold text-teal-700">
                    Open 24 Hours
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-[#0A1D37] text-white rounded-3xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-teal-400 font-semibold text-sm">
                <ShieldCheck className="w-5 h-5" />
                <span>Privacy &amp; Clinical Security</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Your contact information and appointment preferences are stored
                securely in Hospil&apos;s MongoDB database strictly for patient
                coordination.
              </p>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
