import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useSiteContent } from '@/components/SiteContentProvider';

export default function LandingFaq() {
  const { content, pick } = useSiteContent();
  const [openIndex, setOpenIndex] = useState<number>(0);
  const faqs = content.home.faqSection.items;

  return (
    <div className="space-y-3">
      {faqs.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={`${idx}-${item.q.en || item.q.bn}`}
            className={`rounded-2xl border transition-all ${
              isOpen
                ? 'bg-white border-blue-200 shadow-md shadow-blue-900/5'
                : 'bg-white/80 border-slate-200/80 hover:border-blue-200'
            }`}
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
              className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer"
            >
              <span className="font-bold text-sm sm:text-base text-[#0A1D37]">
                {pick(item.q)}
              </span>
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${
                  isOpen
                    ? 'bg-[#1D6CF6] text-white rotate-180'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <ChevronDown className="w-4 h-4" />
              </span>
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                {pick(item.a)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
