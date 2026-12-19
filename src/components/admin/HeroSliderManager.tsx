"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import {
  Loader2,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import CloudinaryUploader from "@/components/CloudinaryUploader";
import type { HeroSlideDTO } from "@/types/hospil";

const EMPTY_FORM = {
  eyebrowBn: "",
  eyebrowEn: "",
  titleLine1Bn: "",
  titleLine1En: "",
  titleLine2Bn: "",
  titleLine2En: "",
  subtitleBn: "",
  subtitleEn: "",
  visitingHoursBn: "সবসময়: সকাল ০৮:০০ – রাত ১০:০০",
  visitingHoursEn: "Daily: 8:00 AM – 10:00 PM",
  ctaLabelBn: "ডাক্তার খুঁজুন",
  ctaLabelEn: "Find a Doctor",
  ctaHref: "/doctors",
  imageUrl: "",
  imagePublicId: "",
  sortOrder: 1,
  active: true,
};

export default function HeroSliderManager({
  showToast,
}: {
  showToast: (msg: string) => void;
}) {
  const [slides, setSlides] = useState<HeroSlideDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchSlides = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/hero-slides", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setSlides(Array.isArray(data.slides) ? data.slides : []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/hero-slides", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          setSlides(Array.isArray(data.slides) ? data.slides : []);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  function resetForm() {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sortOrder: slides.length + 1 });
  }

  function startEdit(slide: HeroSlideDTO) {
    setEditingId(slide._id);
    setForm({
      eyebrowBn: slide.eyebrowBn || "",
      eyebrowEn: slide.eyebrowEn || "",
      titleLine1Bn: slide.titleLine1Bn || "",
      titleLine1En: slide.titleLine1En || "",
      titleLine2Bn: slide.titleLine2Bn || "",
      titleLine2En: slide.titleLine2En || "",
      subtitleBn: slide.subtitleBn || "",
      subtitleEn: slide.subtitleEn || "",
      visitingHoursBn: slide.visitingHoursBn || "",
      visitingHoursEn: slide.visitingHoursEn || "",
      ctaLabelBn: slide.ctaLabelBn || "ডাক্তার খুঁজুন",
      ctaLabelEn: slide.ctaLabelEn || "Find a Doctor",
      ctaHref: slide.ctaHref || "/doctors",
      imageUrl: slide.imageUrl || "",
      imagePublicId: slide.imagePublicId || "",
      sortOrder: slide.sortOrder ?? 1,
      active: slide.active ?? true,
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.imageUrl) {
      showToast("Please upload a slide background image or paste a URL.");
      return;
    }
    setSaving(true);
    try {
      const isEditing = Boolean(editingId);
      const res = await fetch(
        isEditing
          ? `/api/hero-slides/${encodeURIComponent(editingId!)}`
          : "/api/hero-slides",
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save slide");
      showToast(isEditing ? "Hero slide updated!" : "Hero slide added!");
      resetForm();
      await fetchSlides();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save slide");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/hero-slides/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      if (editingId === id) resetForm();
      showToast("Slide deleted.");
      await fetchSlides();
    }
  }

  async function handleToggle(slide: HeroSlideDTO) {
    const res = await fetch(
      `/api/hero-slides/${encodeURIComponent(slide._id)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !slide.active }),
      }
    );
    if (res.ok) await fetchSlides();
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-3.5"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#0A1D37] inline-flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-[#1D6CF6]" />
            <span>{editingId ? "Edit Hero Slide" : "Add Hero Slide"}</span>
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-slate-500 inline-flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Cancel
            </button>
          )}
        </div>

        <p className="text-xs text-slate-500">
          এখানে স্লাইড যোগ করলে হোমপেজের Hero Slider-এ সরাসরি দেখাবে (কোনো স্লাইড না থাকলে ডিফল্ট ৩টি দেখাবে)।
        </p>

        <CloudinaryUploader
          folder="hospil/hero"
          label="Slide Background Image *"
          value={form.imageUrl}
          publicId={form.imagePublicId}
          onChange={(url, publicId) =>
            setForm((f) => ({ ...f, imageUrl: url, imagePublicId: publicId }))
          }
        />

        <div>
          <label className="block text-[11px] font-semibold text-slate-600 mb-1">
            Or Paste Image URL
          </label>
          <input
            value={form.imageUrl}
            onChange={(e) =>
              setForm((f) => ({ ...f, imageUrl: e.target.value }))
            }
            placeholder="https://images.unsplash.com/..."
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Eyebrow (BN)
            </label>
            <input
              value={form.eyebrowBn}
              onChange={(e) =>
                setForm((f) => ({ ...f, eyebrowBn: e.target.value }))
              }
              placeholder="বিশ্বস্ত স্বাস্থ্যসেবা"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Eyebrow (EN)
            </label>
            <input
              value={form.eyebrowEn}
              onChange={(e) =>
                setForm((f) => ({ ...f, eyebrowEn: e.target.value }))
              }
              placeholder="Trusted Healthcare"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Title Line 1 (BN) *
            </label>
            <input
              required
              value={form.titleLine1Bn}
              onChange={(e) =>
                setForm((f) => ({ ...f, titleLine1Bn: e.target.value }))
              }
              placeholder="আপনার সুস্থতাই"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Title Line 1 (EN)
            </label>
            <input
              value={form.titleLine1En}
              onChange={(e) =>
                setForm((f) => ({ ...f, titleLine1En: e.target.value }))
              }
              placeholder="Your Health Is"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Title Line 2 (BN)
            </label>
            <input
              value={form.titleLine2Bn}
              onChange={(e) =>
                setForm((f) => ({ ...f, titleLine2Bn: e.target.value }))
              }
              placeholder="আমাদের অগ্রাধিকার।"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Title Line 2 (EN)
            </label>
            <input
              value={form.titleLine2En}
              onChange={(e) =>
                setForm((f) => ({ ...f, titleLine2En: e.target.value }))
              }
              placeholder="Our Priority."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Subtitle (BN)
            </label>
            <textarea
              rows={2}
              value={form.subtitleBn}
              onChange={(e) =>
                setForm((f) => ({ ...f, subtitleBn: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Subtitle (EN)
            </label>
            <textarea
              rows={2}
              value={form.subtitleEn}
              onChange={(e) =>
                setForm((f) => ({ ...f, subtitleEn: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Visiting Hours (BN)
            </label>
            <input
              value={form.visitingHoursBn}
              onChange={(e) =>
                setForm((f) => ({ ...f, visitingHoursBn: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Visiting Hours (EN)
            </label>
            <input
              value={form.visitingHoursEn}
              onChange={(e) =>
                setForm((f) => ({ ...f, visitingHoursEn: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              CTA (BN)
            </label>
            <input
              value={form.ctaLabelBn}
              onChange={(e) =>
                setForm((f) => ({ ...f, ctaLabelBn: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              CTA (EN)
            </label>
            <input
              value={form.ctaLabelEn}
              onChange={(e) =>
                setForm((f) => ({ ...f, ctaLabelEn: e.target.value }))
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Order
            </label>
            <input
              type="number"
              value={form.sortOrder}
              onChange={(e) =>
                setForm((f) => ({ ...f, sortOrder: Number(e.target.value) }))
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex-1">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              CTA Link
            </label>
            <input
              value={form.ctaHref}
              onChange={(e) =>
                setForm((f) => ({ ...f, ctaHref: e.target.value }))
              }
              placeholder="/doctors"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 pt-4 cursor-pointer">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) =>
                setForm((f) => ({ ...f, active: e.target.checked }))
              }
            />
            Active
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 rounded-xl bg-[#1D6CF6] hover:bg-[#1557D6] disabled:opacity-60 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          <span>{editingId ? "Update Slide" : "Add Slide"}</span>
        </button>
      </form>

      {/* Slides List */}
      <div className="lg:col-span-7 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-[#0A1D37]">
            Hero Slides ({slides.length})
          </h3>
          {loading && <Loader2 className="w-4 h-4 animate-spin text-teal-600" />}
        </div>

        {slides.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-slate-100 text-sm text-slate-500">
            এখনো কোনো কাস্টম স্লাইড যোগ করা হয়নি। হোমপেজে ডিফল্ট ৩টি স্লাইড দেখানো হচ্ছে।
          </div>
        ) : (
          <div className="space-y-3">
            {slides.map((slide) => (
              <div
                key={slide._id}
                className="bg-white rounded-2xl p-4 border border-slate-100 shadow-xs flex flex-col sm:flex-row gap-4 items-start sm:items-center"
              >
                <div className="relative w-full sm:w-36 h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <Image
                    src={slide.imageUrl}
                    alt={slide.titleLine1Bn}
                    fill
                    sizes="150px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                      #{slide.sortOrder}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        slide.active
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {slide.active ? "ACTIVE" : "HIDDEN"}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#0A1D37] truncate">
                    {slide.titleLine1Bn} {slide.titleLine2Bn}
                  </p>
                  {slide.titleLine1En && (
                    <p className="text-xs text-slate-500 truncate">
                      {slide.titleLine1En} {slide.titleLine2En}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleToggle(slide)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                  >
                    {slide.active ? "Hide" : "Show"}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(slide)}
                    className="p-1.5 rounded-lg bg-blue-50 text-[#1D6CF6] hover:bg-blue-100 cursor-pointer"
                    title="Edit"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(slide._id)}
                    className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
