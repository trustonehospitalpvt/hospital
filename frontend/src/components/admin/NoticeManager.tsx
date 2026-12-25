import { useCallback, useEffect, useState } from "react";
import {
  Calendar,
  Loader2,
  Megaphone,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { addDaysIso, getDhakaTodayIso } from "@/lib/date-utils";
import type { NoticeDTO } from "@/types/hospil";
import { apiFetch } from "@/lib/api";

export default function NoticeManager({
  showToast,
}: {
  showToast: (msg: string) => void;
}) {
  const [notices, setNotices] = useState<NoticeDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [textBn, setTextBn] = useState("");
  const [textEn, setTextEn] = useState("");
  const [link, setLink] = useState("");
  const [startDate, setStartDate] = useState<string>(getDhakaTodayIso);
  const [endDate, setEndDate] = useState<string>(() =>
    addDaysIso(getDhakaTodayIso(), 7)
  );
  const [priority, setPriority] = useState(0);
  const [active, setActive] = useState(true);

  const fetchNotices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch("/api/notices", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setNotices(Array.isArray(data.notices) ? data.notices : []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/notices", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          setNotices(Array.isArray(data.notices) ? data.notices : []);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setTextBn("");
    setTextEn("");
    setLink("");
    const today = getDhakaTodayIso();
    setStartDate(today);
    setEndDate(addDaysIso(today, 7));
    setPriority(0);
    setActive(true);
  }

  function startEdit(notice: NoticeDTO) {
    setEditingId(notice._id);
    setTextBn(notice.textBn);
    setTextEn(notice.textEn || "");
    setLink(notice.link || "");
    setStartDate(notice.startDate);
    setEndDate(notice.endDate);
    setPriority(notice.priority ?? 0);
    setActive(notice.active);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const isEditing = Boolean(editingId);
      const res = await apiFetch(
        isEditing
          ? `/api/notices/${encodeURIComponent(editingId!)}`
          : "/api/notices",
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            textBn,
            textEn,
            link,
            startDate,
            endDate,
            priority: Number(priority),
            active,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save notice");
      }
      showToast(isEditing ? "Notice updated!" : "Notice published!");
      resetForm();
      await fetchNotices();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save notice");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await apiFetch(`/api/notices/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      if (editingId === id) resetForm();
      showToast("Notice deleted.");
      await fetchNotices();
    }
  }

  async function handleToggleActive(notice: NoticeDTO) {
    const res = await apiFetch(`/api/notices/${encodeURIComponent(notice._id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !notice.active }),
    });
    if (res.ok) {
      await fetchNotices();
    }
  }

  const today = getDhakaTodayIso();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-[#0A1D37] inline-flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-amber-500" />
            <span>
              {editingId ? "Edit Notice" : "Add Sliding Notice"}
            </span>
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
          )}
        </div>

        <p className="text-xs text-slate-500">
          Noticeটি Navbar-এর ঠিক উপরে স্লাইড (marquee) হয়ে দেখাবে শুধুমাত্র Start Date থেকে End Date-এর মধ্যে।
        </p>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Notice Text (Bangla) *
          </label>
          <textarea
            required
            rows={3}
            value={textBn}
            onChange={(e) => setTextBn(e.target.value)}
            placeholder="যেমন: আগামীকাল সকাল ১০টা থেকে ফ্রি হেলথ ক্যাম্প অনুষ্ঠিত হবে..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Notice Text (English - Optional)
          </label>
          <textarea
            rows={2}
            value={textEn}
            onChange={(e) => setTextEn(e.target.value)}
            placeholder="Free health camp tomorrow from 10:00 AM..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Start Date *
            </label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              End Date *
            </label>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Optional Link
            </label>
            <input
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="/appointment"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Priority
            </label>
            <input
              type="number"
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
          Active (দেখানো চালু রাখুন)
        </label>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          <span>{editingId ? "Update Notice" : "Publish Notice"}</span>
        </button>
      </form>

      {/* Notices List */}
      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#0A1D37]">
            All Notices ({notices.length})
          </h3>
          {loading && <Loader2 className="w-4 h-4 animate-spin text-teal-600" />}
        </div>

        {notices.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 text-sm text-slate-500">
            কোনো নোটিশ এখনো যোগ করা হয়নি।
          </div>
        ) : (
          notices.map((notice) => {
            const isLive =
              notice.active &&
              notice.startDate <= today &&
              notice.endDate >= today;
            return (
              <div
                key={notice._id}
                className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isLive
                            ? "bg-emerald-100 text-emerald-800"
                            : notice.active
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {isLive
                          ? "LIVE NOW"
                          : notice.endDate < today
                            ? "EXPIRED"
                            : notice.active
                              ? "SCHEDULED"
                              : "PAUSED"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                        <Calendar className="w-3 h-3" />
                        {notice.startDate} → {notice.endDate}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#0A1D37]">
                      {notice.textBn}
                    </p>
                    {notice.textEn && (
                      <p className="text-xs text-slate-600">{notice.textEn}</p>
                    )}
                    {notice.link && (
                      <p className="text-[11px] text-[#1D6CF6] font-mono">
                        Link: {notice.link}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => void handleToggleActive(notice)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                    >
                      {notice.active ? "Pause" : "Enable"}
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(notice)}
                      className="p-1.5 rounded-lg bg-blue-50 text-[#1D6CF6] hover:bg-blue-100 cursor-pointer"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(notice._id)}
                      className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
