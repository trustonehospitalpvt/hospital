import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import type { NoticeDTO } from "@/types/hospil";
import { apiFetch } from "@/lib/api";

export default function NoticeTicker() {
  const { lang, t } = useLanguage();
  const [notices, setNotices] = useState<NoticeDTO[]>([]);

  useEffect(() => {
    let active = true;
    apiFetch("/api/notices?active=true", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.ok && Array.isArray(data.notices)) {
          setNotices(data.notices);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (notices.length === 0) {
    return null;
  }

  const renderItems = (prefix: string) =>
    notices.map((notice) => {
      const text =
        lang === "en" && notice.textEn?.trim() ? notice.textEn : notice.textBn;
      const content = (
        <span className="inline-flex items-center gap-2 whitespace-nowrap px-6 text-xs sm:text-[13px] font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-300 shrink-0" />
          <span>{text}</span>
        </span>
      );

      if (notice.link) {
        const isExternal = /^https?:\/\//i.test(notice.link);
        return isExternal ? (
          <a
            key={`${prefix}-${notice._id}`}
            href={notice.link}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline"
          >
            {content}
          </a>
        ) : (
          <Link
            key={`${prefix}-${notice._id}`}
            to={notice.link}
            className="hover:underline"
          >
            {content}
          </Link>
        );
      }

      return <span key={`${prefix}-${notice._id}`}>{content}</span>;
    });

  return (
    <div className="w-full bg-gradient-to-r from-[#0A1D37] via-[#133875] to-[#0A1D37] text-white border-b border-white/10 overflow-hidden no-print">
      <div className="max-w-7xl mx-auto flex items-stretch">
        <div className="shrink-0 bg-amber-400 text-[#0A1D37] px-3 sm:px-4 py-1.5 inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-extrabold tracking-wide z-10 shadow-sm">
          <Megaphone className="w-3.5 h-3.5 shrink-0" />
          <span>{t("নোটিশ", "NOTICE")}</span>
        </div>

        <div className="flex-1 overflow-hidden relative flex items-center py-1.5 notice-marquee-wrapper">
          <div className="notice-marquee-track">
            <div className="flex items-center">{renderItems("a")}</div>
            <div className="flex items-center" aria-hidden="true">
              {renderItems("b")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
