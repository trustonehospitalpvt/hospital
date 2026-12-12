import Image from "next/image";
import Link from "next/link";
import {
  Clock,
  Mail,
  MapPin,
  PhoneCall,
  ShieldCheck,
} from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#0A1D37] text-slate-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center bg-white rounded-xl px-3 py-2 shadow-sm hover:opacity-95 transition-opacity"
            >
              <Image
                src="/logo.png"
                alt="ট্রাস্ট ওয়ান হসপিটাল (প্রাঃ) — Trust One Hospital Pvt."
                width={936}
                height={156}
                className="h-9 sm:h-10 w-auto object-contain"
              />
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">
              মাইজদী, নোয়াখালীর নির্ভরযোগ্য আধুনিক স্বাস্থ্যসেবা কেন্দ্র। ১৮+
              অভিজ্ঞ বিশেষজ্ঞ চিকিৎসক, আধুনিক ডায়াগনস্টিক ও তাৎক্ষণিক SMS
              অ্যাপয়েন্টমেন্ট সুবিধা।
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-blue-300">
              <ShieldCheck className="w-4 h-4" />
              <span>২৪/৭ জরুরি সেবা ও অনলাইন বুকিং</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">দ্রুত লিংক</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/#about"
                  className="hover:text-blue-400 transition-colors"
                >
                  আমাদের সম্পর্কে
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="hover:text-blue-400 transition-colors"
                >
                  চিকিৎসা সেবাসমূহ
                </Link>
              </li>
              <li>
                <Link
                  href="/doctors"
                  className="hover:text-blue-400 transition-colors"
                >
                  বিশেষজ্ঞ চিকিৎসকবৃন্দ
                </Link>
              </li>
              <li>
                <Link
                  href="/appointment"
                  className="hover:text-blue-400 transition-colors"
                >
                  অ্যাপয়েন্টমেন্ট বুক করুন
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="hover:text-blue-400 transition-colors"
                >
                  স্বাস্থ্য ব্লগ
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="hover:text-blue-400 transition-colors"
                >
                  অ্যাডমিন পোর্টাল
                </Link>
              </li>
            </ul>
          </div>

          {/* Departments */}
          <div>
            <h3 className="text-white font-semibold mb-4">প্রধান বিভাগসমূহ</h3>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>মেডিসিন ও হৃদরোগ বিভাগ</li>
              <li>নিউরো-মেডিসিন ও সার্জারি</li>
              <li>নবজাতক, শিশু ও শিশু সার্জারি</li>
              <li>গাইনী, বন্ধ্যাত্ব ও স্ত্রীরোগ</li>
              <li>অর্থোপেডিক্স, ইউরোলজি ও ইএনটি</li>
              <li>বার্ন, প্লাস্টিক ও চর্মরোগ বিভাগ</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">জরুরি ও যোগাযোগ</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span>
                  হাসপাতাল রোড, (পুরাতন পাসপোর্ট অফিসের বিপরীত পাশে), মাইজদী,
                  নোয়াখালী।
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <PhoneCall className="w-4 h-4 text-blue-400 shrink-0" />
                <a
                  href="tel:01895613801"
                  className="hover:text-white transition-colors"
                >
                  01895-613801 (অ্যাপয়েন্টমেন্ট ও হটলাইন)
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <span>info@trustonehospitalpvt.com</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-blue-400 shrink-0" />
                <span>শনি - বৃহস্পতিবার: সকাল ০৮:০০ – রাত ১০:০০</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} ট্রাস্ট ওয়ান হাসপাতাল (প্রাঃ), মাইজদী,
            নোয়াখালী। সর্বস্বত্ব সংরক্ষিত।
          </p>
          <p className="flex flex-wrap items-center gap-2">
            <span>ওয়েবসাইট: trustonehospitalpvt.com</span>
            <span>·</span>
            <span>
              Developed by{" "}
              <a
                href="https://omar.alposoftbd.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-white font-semibold underline-offset-2 hover:underline transition-colors"
              >
                Omar Faruk
              </a>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
