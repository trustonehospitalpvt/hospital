import { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bot,
  Calendar,
  Check,
  Clock,
  Copy,
  Loader2,
  Printer,
  Save,
  Trash2,
  Users,
} from "lucide-react";
import { POSTER_STYLES } from "@/lib/poster-styles";
import {
  formatIsoToDisplayBn,
  getDhakaTodayIso,
  getWeekdayForIso,
} from "@/lib/date-utils";
import DailyListPoster from "@/components/admin/DailyListPoster";
import type {
  DailyDoctorEntryDTO,
  DailyDoctorListDTO,
  DoctorDTO,
} from "@/types/hospil";
import { apiFetch } from "@/lib/api";

export default function DailyDoctorListManager({
  doctors,
  showToast,
}: {
  doctors: DoctorDTO[];
  showToast: (msg: string) => void;
}) {
  const [selectedDate, setSelectedDate] = useState<string>(getDhakaTodayIso);
  const [titleBn, setTitleBn] = useState(
    "যে সকল বিশেষজ্ঞ ডাক্তারগণ চেম্বার করবেন।"
  );
  const [titleEn, setTitleEn] = useState(
    "Specialist Doctors Available for Chamber"
  );
  const [styleId, setStyleId] = useState(1);
  const [footerPhone, setFooterPhone] = useState("+8801895613801");
  const [note, setNote] = useState("");
  const [published, setPublished] = useState(true);
  const [entries, setEntries] = useState<DailyDoctorEntryDTO[]>([]);
  const [posterLang, setPosterLang] = useState<"bn" | "en">("bn");

  const [savedLists, setSavedLists] = useState<DailyDoctorListDTO[]>([]);
  const [saving, setSaving] = useState(false);
  const [syncToAi, setSyncToAi] = useState(true);

  const loadSavedLists = useCallback(async () => {
    try {
      const res = await apiFetch("/api/daily-lists", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setSavedLists(Array.isArray(data.lists) ? data.lists : []);
      }
    } catch {
      // Ignore transient error
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    apiFetch("/api/daily-lists", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          setSavedLists(Array.isArray(data.lists) ? data.lists : []);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    apiFetch(`/api/daily-lists?date=${encodeURIComponent(selectedDate)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (data.list) {
          const list = data.list as DailyDoctorListDTO;
          setTitleBn(list.titleBn || "যে সকল বিশেষজ্ঞ ডাক্তারগণ চেম্বার করবেন।");
          setTitleEn(
            list.titleEn || "Specialist Doctors Available for Chamber"
          );
          setStyleId(list.styleId || 1);
          setFooterPhone(list.footerPhone || "+8801895613801");
          setNote(list.note || "");
          setPublished(list.published ?? true);
          setEntries(Array.isArray(list.entries) ? list.entries : []);
        } else {
          setEntries([]);
          setNote("");
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [selectedDate]);

  function isDoctorSelected(doctorId: string): boolean {
    return entries.some((e) => e.doctorId === doctorId);
  }

  function toggleDoctor(doc: DoctorDTO) {
    setEntries((prev) => {
      if (prev.some((e) => e.doctorId === doc._id)) {
        return prev
          .filter((e) => e.doctorId !== doc._id)
          .map((e, i) => ({ ...e, sortOrder: i + 1 }));
      }
      return [
        ...prev,
        {
          doctorId: doc._id,
          name: doc.name,
          designation: "",
          specialty: doc.specialty,
          department: doc.department,
          chamberStart: "14:00",
          chamberEnd: "20:00",
          imageUrl: doc.imageUrl || "/logo.png",
          phone: doc.phone || "01895-613801",
          sortOrder: prev.length + 1,
        },
      ];
    });
  }

  function updateEntry(
    doctorId: string,
    patch: Partial<DailyDoctorEntryDTO>
  ) {
    setEntries((prev) =>
      prev.map((e) => (e.doctorId === doctorId ? { ...e, ...patch } : e))
    );
  }

  function moveEntry(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= entries.length) return;
    setEntries((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next.map((e, i) => ({ ...e, sortOrder: i + 1 }));
    });
  }

  function selectAllDoctors() {
    setEntries(
      doctors.map((doc, idx) => {
        const existing = entries.find((e) => e.doctorId === doc._id);
        return (
          existing || {
            doctorId: doc._id,
            name: doc.name,
            designation: "",
            specialty: doc.specialty,
            department: doc.department,
            chamberStart: "14:00",
            chamberEnd: "20:00",
            imageUrl: doc.imageUrl || "/logo.png",
            phone: doc.phone || "01895-613801",
            sortOrder: idx + 1,
          }
        );
      })
    );
  }

  function applyCopyFromList(source: DailyDoctorListDTO) {
    setEntries(
      (source.entries || []).map((e, idx) => ({ ...e, sortOrder: idx + 1 }))
    );
    setStyleId(source.styleId || 1);
    setFooterPhone(source.footerPhone || "+8801895613801");
    showToast(`Copied ${source.entries.length} doctors from ${source.date}!`);
  }

  async function handleSave() {
    if (entries.length === 0) {
      showToast("Please select at least one doctor for this date.");
      return;
    }
    setSaving(true);
    try {
      const res = await apiFetch("/api/daily-lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: selectedDate,
          titleBn,
          titleEn,
          styleId,
          footerPhone,
          note,
          published,
          syncToAi,
          entries: entries.map((e, idx) => ({ ...e, sortOrder: idx + 1 })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save daily list");
      }
      showToast(
        `Saved ${selectedDate} doctor list (${entries.length} doctors) & synced to AI Chat!`
      );
      await loadSavedLists();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteSaved(list: DailyDoctorListDTO) {
    if (!list._id) return;
    const res = await apiFetch(`/api/daily-lists/${encodeURIComponent(list._id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast(`Deleted list for ${list.date}.`);
      await loadSavedLists();
      if (list.date === selectedDate) {
        setEntries([]);
      }
    }
  }

  function handlePrintPoster() {
    window.print();
  }

  const weekday = getWeekdayForIso(selectedDate);

  return (
    <div className="space-y-6">
      {/* Top Action & Date Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              Chamber Date (তারিখ)
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-teal-600 absolute left-3 top-2.5" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm font-bold text-[#0A1D37] focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="pt-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-50 text-teal-800 text-xs font-bold">
              {formatIsoToDisplayBn(selectedDate)} · {weekday.bn} ({weekday.en})
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-blue-50 text-[#1D6CF6] text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={syncToAi}
              onChange={(e) => setSyncToAi(e.target.checked)}
              className="rounded"
            />
            <Bot className="w-3.5 h-3.5" />
            <span>Sync to AI Chat</span>
          </label>

          <button
            type="button"
            onClick={handlePrintPoster}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#0A1D37] text-xs font-bold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print / Save PDF</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{saving ? "Saving..." : "Save Daily List"}</span>
          </button>
        </div>
      </div>

      {/* 12 Demo Poster Style Picker */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-3 no-print">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#0A1D37]">
              ১২টি ডেমো পোস্টার স্টাইল (Select 1 of 12 Demo Styles)
            </h3>
            <p className="text-xs text-slate-500">
              যেকোনো স্টাইলে ক্লিক করুন — নিচের লাইভ পোস্টার সাথে সাথে রেডি হয়ে যাবে!
            </p>
          </div>
          <div className="inline-flex items-center rounded-full bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setPosterLang("bn")}
              className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                posterLang === "bn"
                  ? "bg-[#0A1D37] text-white"
                  : "text-slate-600"
              }`}
            >
              বাংলা
            </button>
            <button
              type="button"
              onClick={() => setPosterLang("en")}
              className={`px-3 py-1 rounded-full text-xs font-bold cursor-pointer ${
                posterLang === "en"
                  ? "bg-[#0A1D37] text-white"
                  : "text-slate-600"
              }`}
            >
              EN
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {POSTER_STYLES.map((style) => {
            const active = styleId === style.id;
            return (
              <button
                key={style.id}
                type="button"
                onClick={() => setStyleId(style.id)}
                className={`group rounded-2xl p-2 border-2 text-left transition-all cursor-pointer ${
                  active
                    ? "border-[#1D6CF6] bg-blue-50 shadow-md"
                    : "border-slate-200 hover:border-teal-400 bg-white"
                }`}
              >
                <div
                  className="h-12 w-full rounded-xl mb-1.5 relative overflow-hidden"
                  style={{ background: style.previewGradient }}
                >
                  <span className="absolute top-1 left-1.5 px-1.5 py-0.5 rounded bg-black/40 text-white text-[10px] font-bold">
                    #{style.id}
                  </span>
                  {active && (
                    <span className="absolute top-1 right-1.5 w-5 h-5 rounded-full bg-white text-[#1D6CF6] flex items-center justify-center shadow">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <p className="text-[11px] font-bold text-[#0A1D37] truncate">
                  {style.nameBn}
                </p>
                <p className="text-[10px] text-slate-500 truncate">
                  {style.nameEn}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Left Doctor Selector & Chamber Times | Right Live Poster */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <div className="xl:col-span-5 space-y-5 no-print">
          {/* Poster Settings */}
          <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-[#0A1D37]">
              পোস্টার শিরোনাম ও সেটিংস
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Title (Bangla)
                </label>
                <input
                  value={titleBn}
                  onChange={(e) => setTitleBn(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Title (English)
                </label>
                <input
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Hotline Number
                </label>
                <input
                  value={footerPhone}
                  onChange={(e) => setFooterPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Optional Note
                </label>
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="যেমন: সিরিয়াল আগে নেওয়ার অনুরোধ"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
              />
              Published (AI Chat-এ এই তারিখের লিস্ট দেখাবে)
            </label>
          </div>

          {/* Doctor Picker */}
          <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#0A1D37] inline-flex items-center gap-1.5">
                <Users className="w-4 h-4 text-teal-600" />
                <span>
                  ডাক্তার নির্বাচন করুন ({entries.length}/{doctors.length})
                </span>
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={selectAllDoctors}
                  className="text-[11px] font-bold text-teal-700 hover:underline cursor-pointer"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => setEntries([])}
                  className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 border border-slate-100 rounded-2xl">
              {doctors.map((doc) => {
                const checked = isDoctorSelected(doc._id);
                return (
                  <label
                    key={doc._id}
                    className={`flex items-center gap-3 px-3 py-2.5 cursor-pointer transition-colors ${
                      checked ? "bg-teal-50/70" : "hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDoctor(doc)}
                      className="rounded text-teal-600"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={doc.imageUrl || "/logo.png"}
                      alt={doc.name}
                      className="w-8 h-8 rounded-full object-cover object-top shrink-0 border border-slate-200"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#0A1D37] truncate">
                        {doc.name}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {doc.specialty}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Selected Doctors Chamber Start/End Times */}
          {entries.length > 0 && (
            <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-[#0A1D37] inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#1D6CF6]" />
                <span>চেম্বার শুরু ও শেষের সময় (Start – End Time)</span>
              </h3>

              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {entries.map((entry, idx) => (
                  <div
                    key={`${entry.doctorId}-${idx}`}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-[#0A1D37] truncate">
                        {idx + 1}. {entry.name}
                      </p>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveEntry(idx, -1)}
                          className="p-1 rounded bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer"
                          title="Move up"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveEntry(idx, 1)}
                          className="p-1 rounded bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer"
                          title="Move down"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setEntries((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                          className="p-1 rounded bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                          title="Remove"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500">
                          Title (ঐচ্ছিক)
                        </label>
                        <input
                          value={entry.designation || ""}
                          onChange={(e) =>
                            updateEntry(entry.doctorId, {
                              designation: e.target.value,
                            })
                          }
                          placeholder="সহকারী অধ্যাপক"
                          className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white text-[11px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500">
                          Start Time
                        </label>
                        <input
                          type="time"
                          value={entry.chamberStart}
                          onChange={(e) =>
                            updateEntry(entry.doctorId, {
                              chamberStart: e.target.value,
                            })
                          }
                          className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white text-[11px]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-slate-500">
                          End Time
                        </label>
                        <input
                          type="time"
                          value={entry.chamberEnd}
                          onChange={(e) =>
                            updateEntry(entry.doctorId, {
                              chamberEnd: e.target.value,
                            })
                          }
                          className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white text-[11px]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Saved Daily Lists History */}
          {savedLists.length > 0 && (
            <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-[#0A1D37]">
                সংরক্ষিত দৈনিক তালিকা ({savedLists.length})
              </h3>
              <div className="space-y-2 max-h-56 overflow-y-auto">
                {savedLists.map((item) => {
                  const wd = getWeekdayForIso(item.date);
                  return (
                    <div
                      key={item._id || item.date}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-100 bg-slate-50"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedDate(item.date)}
                        className="text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <p className="text-xs font-bold text-[#0A1D37]">
                          {item.date} ({wd.bn})
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {item.entries?.length || 0} doctors · Style #
                          {item.styleId}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => applyCopyFromList(item)}
                        className="p-1.5 rounded-lg bg-blue-50 text-[#1D6CF6] hover:bg-blue-100 cursor-pointer"
                        title="Copy doctors into current date"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteSaved(item)}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                        title="Delete list"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Live Poster Preview */}
        <div className="xl:col-span-7 xl:sticky xl:top-20">
          <div className="mb-2 flex items-center justify-between text-xs text-slate-500 font-semibold no-print">
            <span>
              Live Poster Preview — Style #{styleId} (
              {POSTER_STYLES.find((s) => s.id === styleId)?.nameBn})
            </span>
            <span>{entries.length} doctors</span>
          </div>
          <DailyListPoster
            date={selectedDate}
            titleBn={titleBn}
            titleEn={titleEn}
            styleId={styleId}
            footerPhone={footerPhone}
            note={note}
            entries={entries}
            posterLang={posterLang}
          />
        </div>
      </div>
    </div>
  );
}
