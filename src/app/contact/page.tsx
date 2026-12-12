import { Clock, Mail, MapPin, PhoneCall } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ContactForm from "@/components/ContactForm";

export default function ContactPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <section className="bg-[#0A1D37] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-teal-400">
            Get in Touch
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold mt-2">
            Contact Hospil Medical Center
          </h1>
          <p className="text-slate-300 mt-3 max-w-2xl text-sm sm:text-base">
            Questions about lab reports, international patient coordination,
            insurance, or inpatient admissions? Reach out anytime.
          </p>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex-1 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            {[
              {
                icon: PhoneCall,
                title: "24/7 Emergency & Helpline",
                line1: "+880 1700-000000",
                line2: "Ambulance & Trauma Dispatch Available 24 Hours",
              },
              {
                icon: MapPin,
                title: "Hospital Campus",
                line1: "Plot 42, Gulshan Avenue",
                line2: "Dhaka 1212, Bangladesh",
              },
              {
                icon: Mail,
                title: "Patient Relations Email",
                line1: "care@hospil.med",
                line2: "admin2@alpo.easy",
              },
              {
                icon: Clock,
                title: "Visiting Hours",
                line1: "OPD: Sat - Thu, 8:00 AM - 10:00 PM",
                line2: "Emergency & ICU: 24/7 Open",
              },
            ].map((item) => (
              <div
                key={item.title}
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
