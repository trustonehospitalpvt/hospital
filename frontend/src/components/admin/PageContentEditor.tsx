import { useEffect, useState } from 'react';
import {
  ExternalLink,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import CloudinaryUploader from '@/components/CloudinaryUploader';
import { apiFetch } from '@/lib/api';
import {
  DEFAULT_SITE_CONTENT,
  deepMergeContent,
  type BilingualText,
  type SiteContentData,
} from '@/lib/default-site-content';
import { CMS_ICON_OPTIONS } from '@/lib/icon-map';
import { useSiteContent } from '@/components/SiteContentProvider';

type SectionKey = keyof SiteContentData;

const SECTION_TABS: Array<{ id: SectionKey; label: string; route: string }> = [
  { id: 'branding', label: 'Branding & Nav/Footer', route: '/' },
  { id: 'home', label: 'Landing Page', route: '/' },
  { id: 'doctorsPage', label: 'Doctors Page', route: '/doctors' },
  { id: 'servicesPage', label: 'Services Page', route: '/services' },
  { id: 'appointmentPage', label: 'Appointment Page', route: '/appointment' },
  { id: 'blogPage', label: 'Blog Page', route: '/blog' },
  { id: 'contactPage', label: 'Contact Page', route: '/contact' },
  { id: 'rulesPage', label: 'Rules Page', route: '/rules' },
  { id: 'termsPage', label: 'Terms Page', route: '/terms' },
];

function BilingualInput({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: BilingualText;
  onChange: (next: BilingualText) => void;
  multiline?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-bold text-slate-700">{label}</label>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        {multiline ? (
          <>
            <textarea
              rows={3}
              value={value.bn}
              onChange={(e) => onChange({ ...value, bn: e.target.value })}
              placeholder="বাংলা"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <textarea
              rows={3}
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              placeholder="English"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </>
        ) : (
          <>
            <input
              type="text"
              value={value.bn}
              onChange={(e) => onChange({ ...value, bn: e.target.value })}
              placeholder="বাংলা"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
            <input
              type="text"
              value={value.en}
              onChange={(e) => onChange({ ...value, en: e.target.value })}
              placeholder="English"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </>
        )}
      </div>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-xs font-bold text-slate-700">{label}</label>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
      />
    </div>
  );
}

function IconSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
    >
      {CMS_ICON_OPTIONS.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-slate-50/70 rounded-2xl border border-slate-200/80 p-5 space-y-4">
      <h4 className="text-sm font-extrabold text-[#0A1D37]">{title}</h4>
      {children}
    </div>
  );
}

export default function PageContentEditor({
  showToast,
  tenantId,
}: {
  showToast: (msg: string) => void;
  tenantId?: string;
}) {
  const { setContentDirect } = useSiteContent();
  const [activeSection, setActiveSection] = useState<SectionKey>('home');
  const [draft, setDraft] = useState<SiteContentData>(DEFAULT_SITE_CONTENT);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const qs = tenantId ? `?tenant=${encodeURIComponent(tenantId)}` : '';
    apiFetch(`/api/site-content${qs}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.ok && json.content) {
          setDraft(
            deepMergeContent(
              DEFAULT_SITE_CONTENT as unknown as Record<string, unknown>,
              json.content as Record<string, unknown>
            ) as unknown as SiteContentData
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tenantId]);

  async function saveSection(section: SectionKey) {
    setSaving(true);
    try {
      const res = await apiFetch('/api/site-content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section,
          data: draft[section],
          tenantId,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Save failed');
      if (json.content) {
        setDraft(json.content);
        setContentDirect(json.content);
      }
      showToast(`Saved "${SECTION_TABS.find((t) => t.id === section)?.label}" successfully!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  }

  async function resetSection(section: SectionKey) {
    if (!confirm(`Reset "${section}" back to default content?`)) return;
    setResetting(true);
    try {
      const res = await apiFetch('/api/site-content/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ section, tenantId }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Reset failed');
      if (json.content) {
        setDraft(json.content);
        setContentDirect(json.content);
      }
      showToast('Section reset to default content.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to reset');
    } finally {
      setResetting(false);
    }
  }

  const currentMeta = SECTION_TABS.find((t) => t.id === activeSection)!;

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0A1D37]">
            All Pages CMS Editor
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Edit Landing Page, Doctors, Services, Appointment, Blog, Contact,
            Rules, Terms, Header &amp; Footer in Bangla &amp; English.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={currentMeta.route}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:border-teal-400 text-xs font-semibold text-slate-700"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Preview {currentMeta.route}
          </a>
          <button
            type="button"
            disabled={resetting || loading}
            onClick={() => resetSection(activeSection)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 hover:bg-rose-50 text-xs font-semibold text-rose-700 disabled:opacity-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Default
          </button>
          <button
            type="button"
            disabled={saving || loading}
            onClick={() => saveSection(activeSection)}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-sm disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            Save Changes
          </button>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="px-6 pt-4 pb-2 border-b border-slate-100 flex flex-wrap gap-2">
        {SECTION_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSection(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              activeSection === tab.id
                ? 'bg-[#0A1D37] text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Editor Body */}
      <div className="p-6 space-y-6">
        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading page content...
          </div>
        ) : activeSection === 'branding' ? (
          <div className="space-y-6">
            <SectionCard title="Hospital Identity & Logo">
              <BilingualInput
                label="Hospital Name (BN / EN)"
                value={draft.branding.name}
                onChange={(name) =>
                  setDraft({ ...draft, branding: { ...draft.branding, name } })
                }
              />
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Logo Image
                </label>
                <CloudinaryUploader
                  value={draft.branding.logoUrl}
                  folder="hospil/branding"
                  onChange={(url) =>
                    setDraft({
                      ...draft,
                      branding: { ...draft.branding, logoUrl: url },
                    })
                  }
                />
                <TextField
                  label="Or Logo URL"
                  value={draft.branding.logoUrl}
                  onChange={(logoUrl) =>
                    setDraft({ ...draft, branding: { ...draft.branding, logoUrl } })
                  }
                />
              </div>
              <BilingualInput
                label="Full Address (BN / EN)"
                value={draft.branding.address}
                onChange={(address) =>
                  setDraft({ ...draft, branding: { ...draft.branding, address } })
                }
              />
              <BilingualInput
                label="Short Location (BN / EN)"
                value={draft.branding.shortLocation}
                onChange={(shortLocation) =>
                  setDraft({
                    ...draft,
                    branding: { ...draft.branding, shortLocation },
                  })
                }
              />
              <BilingualInput
                label="Visiting Hours (BN / EN)"
                value={draft.branding.hours}
                onChange={(hours) =>
                  setDraft({ ...draft, branding: { ...draft.branding, hours } })
                }
              />
            </SectionCard>

            <SectionCard title="Contact & Navigation Buttons">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TextField
                  label="Hotline Phone"
                  value={draft.branding.hotline}
                  onChange={(hotline) =>
                    setDraft({ ...draft, branding: { ...draft.branding, hotline } })
                  }
                />
                <TextField
                  label="International Phone Display"
                  value={draft.branding.intlPhone}
                  onChange={(intlPhone) =>
                    setDraft({
                      ...draft,
                      branding: { ...draft.branding, intlPhone },
                    })
                  }
                />
                <TextField
                  label="Email"
                  value={draft.branding.email}
                  onChange={(email) =>
                    setDraft({ ...draft, branding: { ...draft.branding, email } })
                  }
                />
                <TextField
                  label="Website Domain"
                  value={draft.branding.website}
                  onChange={(website) =>
                    setDraft({ ...draft, branding: { ...draft.branding, website } })
                  }
                />
                <TextField
                  label="Google Maps URL"
                  value={draft.branding.googleMapsUrl}
                  onChange={(googleMapsUrl) =>
                    setDraft({
                      ...draft,
                      branding: { ...draft.branding, googleMapsUrl },
                    })
                  }
                />
                <TextField
                  label="Plus Code"
                  value={draft.branding.plusCode}
                  onChange={(plusCode) =>
                    setDraft({
                      ...draft,
                      branding: { ...draft.branding, plusCode },
                    })
                  }
                />
              </div>
              <BilingualInput
                label="Navbar Emergency Button Label"
                value={draft.branding.navEmergencyLabel}
                onChange={(navEmergencyLabel) =>
                  setDraft({
                    ...draft,
                    branding: { ...draft.branding, navEmergencyLabel },
                  })
                }
              />
              <BilingualInput
                label="Navbar Appointment Button Label"
                value={draft.branding.navAppointmentLabel}
                onChange={(navAppointmentLabel) =>
                  setDraft({
                    ...draft,
                    branding: { ...draft.branding, navAppointmentLabel },
                  })
                }
              />
            </SectionCard>

            <SectionCard title="Footer Content & Departments">
              <BilingualInput
                label="Footer Description"
                multiline
                value={draft.branding.footerDescription}
                onChange={(footerDescription) =>
                  setDraft({
                    ...draft,
                    branding: { ...draft.branding, footerDescription },
                  })
                }
              />
              <BilingualInput
                label="Footer Badge Text"
                value={draft.branding.footerBadge}
                onChange={(footerBadge) =>
                  setDraft({
                    ...draft,
                    branding: { ...draft.branding, footerBadge },
                  })
                }
              />
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Footer Key Departments
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        branding: {
                          ...draft.branding,
                          footerDepartments: [
                            ...draft.branding.footerDepartments,
                            { bn: 'নতুন বিভাগ', en: 'New Department' },
                          ],
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>
                {draft.branding.footerDepartments.map((dept, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <div className="flex-1 grid grid-cols-2 gap-2">
                      <input
                        value={dept.bn}
                        onChange={(e) => {
                          const next = [...draft.branding.footerDepartments];
                          next[idx] = { ...dept, bn: e.target.value };
                          setDraft({
                            ...draft,
                            branding: { ...draft.branding, footerDepartments: next },
                          });
                        }}
                        placeholder="বাংলা"
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                      />
                      <input
                        value={dept.en}
                        onChange={(e) => {
                          const next = [...draft.branding.footerDepartments];
                          next[idx] = { ...dept, en: e.target.value };
                          setDraft({
                            ...draft,
                            branding: { ...draft.branding, footerDepartments: next },
                          });
                        }}
                        placeholder="English"
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const next = draft.branding.footerDepartments.filter(
                          (_, i) => i !== idx
                        );
                        setDraft({
                          ...draft,
                          branding: { ...draft.branding, footerDepartments: next },
                        });
                      }}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <TextField
                  label="Footer Developer Credit Name"
                  value={draft.branding.developerName}
                  onChange={(developerName) =>
                    setDraft({
                      ...draft,
                      branding: { ...draft.branding, developerName },
                    })
                  }
                />
                <TextField
                  label="Developer Credit URL"
                  value={draft.branding.developerUrl}
                  onChange={(developerUrl) =>
                    setDraft({
                      ...draft,
                      branding: { ...draft.branding, developerUrl },
                    })
                  }
                />
              </div>
            </SectionCard>
          </div>
        ) : activeSection === 'home' ? (
          <div className="space-y-6">
            <p className="text-xs text-slate-500 bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5">
              Tip: Hero Slides are managed in the <strong>Hero Slider</strong> tab,
              Notice Bar in <strong>Notice Bar</strong> tab, and Doctors/Services/Blog
              items in their respective tabs.
            </p>

            {/* Quick Highlights */}
            <SectionCard title="Quick Highlights Cards (Below Hero)">
              {draft.home.quickHighlights.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-4 border border-slate-200 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-600">
                      Card #{idx + 1}
                    </span>
                    <IconSelect
                      value={item.icon}
                      onChange={(icon) => {
                        const next = [...draft.home.quickHighlights];
                        next[idx] = { ...item, icon };
                        setDraft({
                          ...draft,
                          home: { ...draft.home, quickHighlights: next },
                        });
                      }}
                    />
                  </div>
                  <BilingualInput
                    label="Title"
                    value={item.title}
                    onChange={(title) => {
                      const next = [...draft.home.quickHighlights];
                      next[idx] = { ...item, title };
                      setDraft({
                        ...draft,
                        home: { ...draft.home, quickHighlights: next },
                      });
                    }}
                  />
                  <BilingualInput
                    label="Description"
                    value={item.desc}
                    onChange={(desc) => {
                      const next = [...draft.home.quickHighlights];
                      next[idx] = { ...item, desc };
                      setDraft({
                        ...draft,
                        home: { ...draft.home, quickHighlights: next },
                      });
                    }}
                  />
                </div>
              ))}
            </SectionCard>

            {/* About Us */}
            <SectionCard title="About Us Section">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Section Image
                </label>
                <CloudinaryUploader
                  value={draft.home.about.imageUrl}
                  folder="hospil/pages"
                  onChange={(imageUrl) =>
                    setDraft({
                      ...draft,
                      home: {
                        ...draft.home,
                        about: { ...draft.home.about, imageUrl },
                      },
                    })
                  }
                />
              </div>
              <BilingualInput
                label="Eyebrow"
                value={draft.home.about.eyebrow}
                onChange={(eyebrow) =>
                  setDraft({
                    ...draft,
                    home: { ...draft.home, about: { ...draft.home.about, eyebrow } },
                  })
                }
              />
              <BilingualInput
                label="Heading Line 1"
                value={draft.home.about.headingLine1}
                onChange={(headingLine1) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      about: { ...draft.home.about, headingLine1 },
                    },
                  })
                }
              />
              <BilingualInput
                label="Heading Line 2"
                value={draft.home.about.headingLine2}
                onChange={(headingLine2) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      about: { ...draft.home.about, headingLine2 },
                    },
                  })
                }
              />
              <BilingualInput
                label="Highlight Quote"
                value={draft.home.about.quote}
                onChange={(quote) =>
                  setDraft({
                    ...draft,
                    home: { ...draft.home, about: { ...draft.home.about, quote } },
                  })
                }
              />
              <BilingualInput
                label="Description"
                multiline
                value={draft.home.about.description}
                onChange={(description) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      about: { ...draft.home.about, description },
                    },
                  })
                }
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <BilingualInput
                  label="Rating Score (e.g. 4.9/5)"
                  value={draft.home.about.ratingScore}
                  onChange={(ratingScore) =>
                    setDraft({
                      ...draft,
                      home: {
                        ...draft.home,
                        about: { ...draft.home.about, ratingScore },
                      },
                    })
                  }
                />
                <BilingualInput
                  label="Rating Subtitle"
                  value={draft.home.about.ratingLabel}
                  onChange={(ratingLabel) =>
                    setDraft({
                      ...draft,
                      home: {
                        ...draft.home,
                        about: { ...draft.home.about, ratingLabel },
                      },
                    })
                  }
                />
                <BilingualInput
                  label="CTA Button"
                  value={draft.home.about.ctaLabel}
                  onChange={(ctaLabel) =>
                    setDraft({
                      ...draft,
                      home: {
                        ...draft.home,
                        about: { ...draft.home.about, ctaLabel },
                      },
                    })
                  }
                />
                <BilingualInput
                  label="Avatar Trust Label"
                  value={draft.home.about.trustLabel}
                  onChange={(trustLabel) =>
                    setDraft({
                      ...draft,
                      home: {
                        ...draft.home,
                        about: { ...draft.home.about, trustLabel },
                      },
                    })
                  }
                />
                <BilingualInput
                  label="Stat 1 Value (e.g. 98%)"
                  value={draft.home.about.stat1Value}
                  onChange={(stat1Value) =>
                    setDraft({
                      ...draft,
                      home: {
                        ...draft.home,
                        about: { ...draft.home.about, stat1Value },
                      },
                    })
                  }
                />
                <BilingualInput
                  label="Stat 1 Label"
                  value={draft.home.about.stat1Label}
                  onChange={(stat1Label) =>
                    setDraft({
                      ...draft,
                      home: {
                        ...draft.home,
                        about: { ...draft.home.about, stat1Label },
                      },
                    })
                  }
                />
              </div>
              <BilingualInput
                label="Stat 2 Label (Doctors count auto-calculated)"
                value={draft.home.about.stat2Label}
                onChange={(stat2Label) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      about: { ...draft.home.about, stat2Label },
                    },
                  })
                }
              />
            </SectionCard>

            {/* Counters */}
            <SectionCard title="Dark Counters Strip">
              {draft.home.counters.map((c, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-600">
                      Counter #{idx + 1}{' '}
                      {idx < 2 ? '(Leave value empty for live DB count)' : ''}
                    </span>
                    <IconSelect
                      value={c.icon}
                      onChange={(icon) => {
                        const next = [...draft.home.counters];
                        next[idx] = { ...c, icon };
                        setDraft({
                          ...draft,
                          home: { ...draft.home, counters: next },
                        });
                      }}
                    />
                  </div>
                  <BilingualInput
                    label="Value"
                    value={c.value}
                    onChange={(value) => {
                      const next = [...draft.home.counters];
                      next[idx] = { ...c, value };
                      setDraft({
                        ...draft,
                        home: { ...draft.home, counters: next },
                      });
                    }}
                  />
                  <BilingualInput
                    label="Label"
                    value={c.label}
                    onChange={(label) => {
                      const next = [...draft.home.counters];
                      next[idx] = { ...c, label };
                      setDraft({
                        ...draft,
                        home: { ...draft.home, counters: next },
                      });
                    }}
                  />
                  <BilingualInput
                    label="Sub-label"
                    value={c.sub}
                    onChange={(sub) => {
                      const next = [...draft.home.counters];
                      next[idx] = { ...c, sub };
                      setDraft({
                        ...draft,
                        home: { ...draft.home, counters: next },
                      });
                    }}
                  />
                </div>
              ))}
            </SectionCard>

            {/* Doctors, Services, Blog headings */}
            <SectionCard title="Doctors Showcase Heading">
              <BilingualInput
                label="Eyebrow"
                value={draft.home.doctorsSection.eyebrow}
                onChange={(eyebrow) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      doctorsSection: { ...draft.home.doctorsSection, eyebrow },
                    },
                  })
                }
              />
              <BilingualInput
                label="Title"
                value={draft.home.doctorsSection.title}
                onChange={(title) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      doctorsSection: { ...draft.home.doctorsSection, title },
                    },
                  })
                }
              />
              <BilingualInput
                label="Subtitle"
                multiline
                value={draft.home.doctorsSection.subtitle}
                onChange={(subtitle) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      doctorsSection: { ...draft.home.doctorsSection, subtitle },
                    },
                  })
                }
              />
              <BilingualInput
                label="CTA Button"
                value={draft.home.doctorsSection.ctaLabel}
                onChange={(ctaLabel) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      doctorsSection: { ...draft.home.doctorsSection, ctaLabel },
                    },
                  })
                }
              />
            </SectionCard>

            {/* 3-Step Process */}
            <SectionCard title="3-Step Booking Process">
              <BilingualInput
                label="Eyebrow"
                value={draft.home.processSection.eyebrow}
                onChange={(eyebrow) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      processSection: { ...draft.home.processSection, eyebrow },
                    },
                  })
                }
              />
              <BilingualInput
                label="Heading"
                value={draft.home.processSection.title}
                onChange={(title) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      processSection: { ...draft.home.processSection, title },
                    },
                  })
                }
              />
              {draft.home.processSection.steps.map((step, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">
                      Step {idx + 1}
                    </span>
                    <IconSelect
                      value={step.icon}
                      onChange={(icon) => {
                        const steps = [...draft.home.processSection.steps];
                        steps[idx] = { ...step, icon };
                        setDraft({
                          ...draft,
                          home: {
                            ...draft.home,
                            processSection: { ...draft.home.processSection, steps },
                          },
                        });
                      }}
                    />
                  </div>
                  <BilingualInput
                    label="Title"
                    value={step.title}
                    onChange={(title) => {
                      const steps = [...draft.home.processSection.steps];
                      steps[idx] = { ...step, title };
                      setDraft({
                        ...draft,
                        home: {
                          ...draft.home,
                          processSection: { ...draft.home.processSection, steps },
                        },
                      });
                    }}
                  />
                  <BilingualInput
                    label="Description"
                    multiline
                    value={step.desc}
                    onChange={(desc) => {
                      const steps = [...draft.home.processSection.steps];
                      steps[idx] = { ...step, desc };
                      setDraft({
                        ...draft,
                        home: {
                          ...draft.home,
                          processSection: { ...draft.home.processSection, steps },
                        },
                      });
                    }}
                  />
                </div>
              ))}
            </SectionCard>

            {/* Why Choose Us */}
            <SectionCard title="Why Choose Us Section">
              <BilingualInput
                label="Eyebrow"
                value={draft.home.whyChooseUs.eyebrow}
                onChange={(eyebrow) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      whyChooseUs: { ...draft.home.whyChooseUs, eyebrow },
                    },
                  })
                }
              />
              <BilingualInput
                label="Title"
                value={draft.home.whyChooseUs.title}
                onChange={(title) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      whyChooseUs: { ...draft.home.whyChooseUs, title },
                    },
                  })
                }
              />
              <BilingualInput
                label="Description"
                multiline
                value={draft.home.whyChooseUs.description}
                onChange={(description) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      whyChooseUs: { ...draft.home.whyChooseUs, description },
                    },
                  })
                }
              />
              {draft.home.whyChooseUs.cards.map((card, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">
                      Feature #{idx + 1}
                    </span>
                    <IconSelect
                      value={card.icon}
                      onChange={(icon) => {
                        const cards = [...draft.home.whyChooseUs.cards];
                        cards[idx] = { ...card, icon };
                        setDraft({
                          ...draft,
                          home: {
                            ...draft.home,
                            whyChooseUs: { ...draft.home.whyChooseUs, cards },
                          },
                        });
                      }}
                    />
                  </div>
                  <BilingualInput
                    label="Title"
                    value={card.title}
                    onChange={(title) => {
                      const cards = [...draft.home.whyChooseUs.cards];
                      cards[idx] = { ...card, title };
                      setDraft({
                        ...draft,
                        home: {
                          ...draft.home,
                          whyChooseUs: { ...draft.home.whyChooseUs, cards },
                        },
                      });
                    }}
                  />
                  <BilingualInput
                    label="Description"
                    value={card.desc}
                    onChange={(desc) => {
                      const cards = [...draft.home.whyChooseUs.cards];
                      cards[idx] = { ...card, desc };
                      setDraft({
                        ...draft,
                        home: {
                          ...draft.home,
                          whyChooseUs: { ...draft.home.whyChooseUs, cards },
                        },
                      });
                    }}
                  />
                </div>
              ))}
            </SectionCard>

            {/* Testimonials */}
            <SectionCard title="Patient Testimonials">
              <BilingualInput
                label="Section Eyebrow"
                value={draft.home.testimonialsSection.eyebrow}
                onChange={(eyebrow) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      testimonialsSection: {
                        ...draft.home.testimonialsSection,
                        eyebrow,
                      },
                    },
                  })
                }
              />
              <BilingualInput
                label="Section Title"
                value={draft.home.testimonialsSection.title}
                onChange={(title) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      testimonialsSection: {
                        ...draft.home.testimonialsSection,
                        title,
                      },
                    },
                  })
                }
              />
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      testimonialsSection: {
                        ...draft.home.testimonialsSection,
                        items: [
                          ...draft.home.testimonialsSection.items,
                          {
                            name: { bn: 'রোগীর নাম', en: 'Patient Name' },
                            role: { bn: 'বিভাগ · ঠিকানা', en: 'Department · City' },
                            quote: { bn: 'মতামত লিখুন', en: 'Write review here' },
                            rating: 5,
                          },
                        ],
                      },
                    },
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Testimonial
              </button>
              {draft.home.testimonialsSection.items.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">
                      Review #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const items = draft.home.testimonialsSection.items.filter(
                          (_, i) => i !== idx
                        );
                        setDraft({
                          ...draft,
                          home: {
                            ...draft.home,
                            testimonialsSection: {
                              ...draft.home.testimonialsSection,
                              items,
                            },
                          },
                        });
                      }}
                      className="text-rose-500 hover:bg-rose-50 p-1 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <BilingualInput
                    label="Patient Name"
                    value={item.name}
                    onChange={(name) => {
                      const items = [...draft.home.testimonialsSection.items];
                      items[idx] = { ...item, name };
                      setDraft({
                        ...draft,
                        home: {
                          ...draft.home,
                          testimonialsSection: {
                            ...draft.home.testimonialsSection,
                            items,
                          },
                        },
                      });
                    }}
                  />
                  <BilingualInput
                    label="Role / Location"
                    value={item.role}
                    onChange={(role) => {
                      const items = [...draft.home.testimonialsSection.items];
                      items[idx] = { ...item, role };
                      setDraft({
                        ...draft,
                        home: {
                          ...draft.home,
                          testimonialsSection: {
                            ...draft.home.testimonialsSection,
                            items,
                          },
                        },
                      });
                    }}
                  />
                  <BilingualInput
                    label="Quote"
                    multiline
                    value={item.quote}
                    onChange={(quote) => {
                      const items = [...draft.home.testimonialsSection.items];
                      items[idx] = { ...item, quote };
                      setDraft({
                        ...draft,
                        home: {
                          ...draft.home,
                          testimonialsSection: {
                            ...draft.home.testimonialsSection,
                            items,
                          },
                        },
                      });
                    }}
                  />
                </div>
              ))}
            </SectionCard>

            {/* FAQ */}
            <SectionCard title="FAQ Section">
              <BilingualInput
                label="Eyebrow"
                value={draft.home.faqSection.eyebrow}
                onChange={(eyebrow) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      faqSection: { ...draft.home.faqSection, eyebrow },
                    },
                  })
                }
              />
              <BilingualInput
                label="Title"
                value={draft.home.faqSection.title}
                onChange={(title) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      faqSection: { ...draft.home.faqSection, title },
                    },
                  })
                }
              />
              <BilingualInput
                label="Description"
                multiline
                value={draft.home.faqSection.description}
                onChange={(description) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      faqSection: { ...draft.home.faqSection, description },
                    },
                  })
                }
              />
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      faqSection: {
                        ...draft.home.faqSection,
                        items: [
                          ...draft.home.faqSection.items,
                          {
                            q: { bn: 'নতুন প্রশ্ন?', en: 'New question?' },
                            a: { bn: 'উত্তর লিখুন।', en: 'Write answer here.' },
                          },
                        ],
                      },
                    },
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" /> Add FAQ
              </button>
              {draft.home.faqSection.items.map((faq, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">
                      FAQ #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const items = draft.home.faqSection.items.filter(
                          (_, i) => i !== idx
                        );
                        setDraft({
                          ...draft,
                          home: {
                            ...draft.home,
                            faqSection: { ...draft.home.faqSection, items },
                          },
                        });
                      }}
                      className="text-rose-500 hover:bg-rose-50 p-1 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <BilingualInput
                    label="Question"
                    value={faq.q}
                    onChange={(q) => {
                      const items = [...draft.home.faqSection.items];
                      items[idx] = { ...faq, q };
                      setDraft({
                        ...draft,
                        home: {
                          ...draft.home,
                          faqSection: { ...draft.home.faqSection, items },
                        },
                      });
                    }}
                  />
                  <BilingualInput
                    label="Answer"
                    multiline
                    value={faq.a}
                    onChange={(a) => {
                      const items = [...draft.home.faqSection.items];
                      items[idx] = { ...faq, a };
                      setDraft({
                        ...draft,
                        home: {
                          ...draft.home,
                          faqSection: { ...draft.home.faqSection, items },
                        },
                      });
                    }}
                  />
                </div>
              ))}
            </SectionCard>

            {/* Services & Blog headings + Bottom CTA */}
            <SectionCard title="Services & Blog Headings + Bottom CTA Banner">
              <BilingualInput
                label="Services Section Title"
                value={draft.home.servicesSection.title}
                onChange={(title) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      servicesSection: { ...draft.home.servicesSection, title },
                    },
                  })
                }
              />
              <BilingualInput
                label="Blog Section Title"
                value={draft.home.blogSection.title}
                onChange={(title) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      blogSection: { ...draft.home.blogSection, title },
                    },
                  })
                }
              />
              <BilingualInput
                label="Bottom CTA Eyebrow"
                value={draft.home.ctaBanner.eyebrow}
                onChange={(eyebrow) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      ctaBanner: { ...draft.home.ctaBanner, eyebrow },
                    },
                  })
                }
              />
              <BilingualInput
                label="Bottom CTA Title"
                value={draft.home.ctaBanner.title}
                onChange={(title) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      ctaBanner: { ...draft.home.ctaBanner, title },
                    },
                  })
                }
              />
              <BilingualInput
                label="Bottom CTA Subtitle"
                value={draft.home.ctaBanner.subtitle}
                onChange={(subtitle) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      ctaBanner: { ...draft.home.ctaBanner, subtitle },
                    },
                  })
                }
              />
              <BilingualInput
                label="Bottom CTA Primary Button"
                value={draft.home.ctaBanner.primaryBtn}
                onChange={(primaryBtn) =>
                  setDraft({
                    ...draft,
                    home: {
                      ...draft.home,
                      ctaBanner: { ...draft.home.ctaBanner, primaryBtn },
                    },
                  })
                }
              />
            </SectionCard>
          </div>
        ) : activeSection === 'doctorsPage' ? (
          <SectionCard title="Doctors Page Header">
            <BilingualInput
              label="Eyebrow"
              value={draft.doctorsPage.eyebrow}
              onChange={(eyebrow) =>
                setDraft({ ...draft, doctorsPage: { ...draft.doctorsPage, eyebrow } })
              }
            />
            <BilingualInput
              label="Title"
              value={draft.doctorsPage.title}
              onChange={(title) =>
                setDraft({ ...draft, doctorsPage: { ...draft.doctorsPage, title } })
              }
            />
            <BilingualInput
              label="Subtitle"
              multiline
              value={draft.doctorsPage.subtitle}
              onChange={(subtitle) =>
                setDraft({ ...draft, doctorsPage: { ...draft.doctorsPage, subtitle } })
              }
            />
          </SectionCard>
        ) : activeSection === 'servicesPage' ? (
          <SectionCard title="Services Page Header & CTA">
            <BilingualInput
              label="Eyebrow"
              value={draft.servicesPage.eyebrow}
              onChange={(eyebrow) =>
                setDraft({
                  ...draft,
                  servicesPage: { ...draft.servicesPage, eyebrow },
                })
              }
            />
            <BilingualInput
              label="Title"
              value={draft.servicesPage.title}
              onChange={(title) =>
                setDraft({
                  ...draft,
                  servicesPage: { ...draft.servicesPage, title },
                })
              }
            />
            <BilingualInput
              label="Subtitle"
              multiline
              value={draft.servicesPage.subtitle}
              onChange={(subtitle) =>
                setDraft({
                  ...draft,
                  servicesPage: { ...draft.servicesPage, subtitle },
                })
              }
            />
            <BilingualInput
              label="Book Button Label"
              value={draft.servicesPage.bookCta}
              onChange={(bookCta) =>
                setDraft({
                  ...draft,
                  servicesPage: { ...draft.servicesPage, bookCta },
                })
              }
            />
          </SectionCard>
        ) : activeSection === 'appointmentPage' ? (
          <div className="space-y-6">
            <SectionCard title="Appointment Page Header & Sidebar">
              <BilingualInput
                label="Eyebrow"
                value={draft.appointmentPage.eyebrow}
                onChange={(eyebrow) =>
                  setDraft({
                    ...draft,
                    appointmentPage: { ...draft.appointmentPage, eyebrow },
                  })
                }
              />
              <BilingualInput
                label="Title"
                value={draft.appointmentPage.title}
                onChange={(title) =>
                  setDraft({
                    ...draft,
                    appointmentPage: { ...draft.appointmentPage, title },
                  })
                }
              />
              <BilingualInput
                label="Subtitle"
                multiline
                value={draft.appointmentPage.subtitle}
                onChange={(subtitle) =>
                  setDraft({
                    ...draft,
                    appointmentPage: { ...draft.appointmentPage, subtitle },
                  })
                }
              />
              <BilingualInput
                label="Emergency Box Title"
                value={draft.appointmentPage.emergencyTitle}
                onChange={(emergencyTitle) =>
                  setDraft({
                    ...draft,
                    appointmentPage: { ...draft.appointmentPage, emergencyTitle },
                  })
                }
              />
              <BilingualInput
                label="Emergency Box Description"
                multiline
                value={draft.appointmentPage.emergencyDesc}
                onChange={(emergencyDesc) =>
                  setDraft({
                    ...draft,
                    appointmentPage: { ...draft.appointmentPage, emergencyDesc },
                  })
                }
              />
              <BilingualInput
                label="Privacy Box Title"
                value={draft.appointmentPage.privacyTitle}
                onChange={(privacyTitle) =>
                  setDraft({
                    ...draft,
                    appointmentPage: { ...draft.appointmentPage, privacyTitle },
                  })
                }
              />
              <BilingualInput
                label="Privacy Box Description"
                multiline
                value={draft.appointmentPage.privacyDesc}
                onChange={(privacyDesc) =>
                  setDraft({
                    ...draft,
                    appointmentPage: { ...draft.appointmentPage, privacyDesc },
                  })
                }
              />
            </SectionCard>

            <SectionCard title="Clinic Hours Rows">
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    appointmentPage: {
                      ...draft.appointmentPage,
                      clinicHoursRows: [
                        ...draft.appointmentPage.clinicHoursRows,
                        {
                          day: { bn: 'দিন', en: 'Day' },
                          time: { bn: 'সময়', en: 'Time' },
                          highlight: false,
                        },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Row
              </button>
              {draft.appointmentPage.clinicHoursRows.map((row, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                      <input
                        type="checkbox"
                        checked={Boolean(row.highlight)}
                        onChange={(e) => {
                          const rows = [...draft.appointmentPage.clinicHoursRows];
                          rows[idx] = { ...row, highlight: e.target.checked };
                          setDraft({
                            ...draft,
                            appointmentPage: {
                              ...draft.appointmentPage,
                              clinicHoursRows: rows,
                            },
                          });
                        }}
                      />
                      Highlight row (teal)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const rows = draft.appointmentPage.clinicHoursRows.filter(
                          (_, i) => i !== idx
                        );
                        setDraft({
                          ...draft,
                          appointmentPage: {
                            ...draft.appointmentPage,
                            clinicHoursRows: rows,
                          },
                        });
                      }}
                      className="text-rose-500 p-1 rounded hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <BilingualInput
                    label="Day Label"
                    value={row.day}
                    onChange={(day) => {
                      const rows = [...draft.appointmentPage.clinicHoursRows];
                      rows[idx] = { ...row, day };
                      setDraft({
                        ...draft,
                        appointmentPage: {
                          ...draft.appointmentPage,
                          clinicHoursRows: rows,
                        },
                      });
                    }}
                  />
                  <BilingualInput
                    label="Time Label"
                    value={row.time}
                    onChange={(time) => {
                      const rows = [...draft.appointmentPage.clinicHoursRows];
                      rows[idx] = { ...row, time };
                      setDraft({
                        ...draft,
                        appointmentPage: {
                          ...draft.appointmentPage,
                          clinicHoursRows: rows,
                        },
                      });
                    }}
                  />
                </div>
              ))}
            </SectionCard>
          </div>
        ) : activeSection === 'blogPage' ? (
          <SectionCard title="Blog Page Header">
            <BilingualInput
              label="Eyebrow"
              value={draft.blogPage.eyebrow}
              onChange={(eyebrow) =>
                setDraft({ ...draft, blogPage: { ...draft.blogPage, eyebrow } })
              }
            />
            <BilingualInput
              label="Title"
              value={draft.blogPage.title}
              onChange={(title) =>
                setDraft({ ...draft, blogPage: { ...draft.blogPage, title } })
              }
            />
            <BilingualInput
              label="Subtitle"
              multiline
              value={draft.blogPage.subtitle}
              onChange={(subtitle) =>
                setDraft({ ...draft, blogPage: { ...draft.blogPage, subtitle } })
              }
            />
          </SectionCard>
        ) : activeSection === 'contactPage' ? (
          <SectionCard title="Contact Page Content">
            <BilingualInput
              label="Eyebrow"
              value={draft.contactPage.eyebrow}
              onChange={(eyebrow) =>
                setDraft({ ...draft, contactPage: { ...draft.contactPage, eyebrow } })
              }
            />
            <BilingualInput
              label="Title"
              value={draft.contactPage.title}
              onChange={(title) =>
                setDraft({ ...draft, contactPage: { ...draft.contactPage, title } })
              }
            />
            <BilingualInput
              label="Subtitle"
              multiline
              value={draft.contactPage.subtitle}
              onChange={(subtitle) =>
                setDraft({
                  ...draft,
                  contactPage: { ...draft.contactPage, subtitle },
                })
              }
            />
            <BilingualInput
              label="Hotline Card Title"
              value={draft.contactPage.hotlineTitle}
              onChange={(hotlineTitle) =>
                setDraft({
                  ...draft,
                  contactPage: { ...draft.contactPage, hotlineTitle },
                })
              }
            />
            <BilingualInput
              label="Hotline Card Subtext"
              value={draft.contactPage.hotlineSub}
              onChange={(hotlineSub) =>
                setDraft({
                  ...draft,
                  contactPage: { ...draft.contactPage, hotlineSub },
                })
              }
            />
            <BilingualInput
              label="Emergency Hours Note"
              value={draft.contactPage.emergencyHoursNote}
              onChange={(emergencyHoursNote) =>
                setDraft({
                  ...draft,
                  contactPage: { ...draft.contactPage, emergencyHoursNote },
                })
              }
            />
            <BilingualInput
              label="Google Maps Link Label"
              value={draft.contactPage.mapCta}
              onChange={(mapCta) =>
                setDraft({ ...draft, contactPage: { ...draft.contactPage, mapCta } })
              }
            />
          </SectionCard>
        ) : activeSection === 'rulesPage' ? (
          <div className="space-y-6">
            <SectionCard title="Rules Page Header & Bottom Notice">
              <BilingualInput
                label="Eyebrow"
                value={draft.rulesPage.eyebrow}
                onChange={(eyebrow) =>
                  setDraft({ ...draft, rulesPage: { ...draft.rulesPage, eyebrow } })
                }
              />
              <BilingualInput
                label="Title"
                value={draft.rulesPage.title}
                onChange={(title) =>
                  setDraft({ ...draft, rulesPage: { ...draft.rulesPage, title } })
                }
              />
              <BilingualInput
                label="Subtitle"
                multiline
                value={draft.rulesPage.subtitle}
                onChange={(subtitle) =>
                  setDraft({ ...draft, rulesPage: { ...draft.rulesPage, subtitle } })
                }
              />
              <BilingualInput
                label="Bottom Notice Title"
                value={draft.rulesPage.bottomNoticeTitle}
                onChange={(bottomNoticeTitle) =>
                  setDraft({
                    ...draft,
                    rulesPage: { ...draft.rulesPage, bottomNoticeTitle },
                  })
                }
              />
              <BilingualInput
                label="Bottom Notice Description"
                value={draft.rulesPage.bottomNoticeDesc}
                onChange={(bottomNoticeDesc) =>
                  setDraft({
                    ...draft,
                    rulesPage: { ...draft.rulesPage, bottomNoticeDesc },
                  })
                }
              />
            </SectionCard>

            <SectionCard title="Rule Cards (One bullet per line)">
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    rulesPage: {
                      ...draft.rulesPage,
                      rules: [
                        ...draft.rulesPage.rules,
                        {
                          icon: 'ShieldCheck',
                          title: { bn: 'নতুন নিয়ম', en: 'New Rule' },
                          pointsBn: ['নিয়মের বিবরণ লিখুন।'],
                          pointsEn: ['Describe the rule here.'],
                        },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Rule Card
              </button>
              {draft.rulesPage.rules.map((rule, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-4 border border-slate-200 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <IconSelect
                      value={rule.icon}
                      onChange={(icon) => {
                        const rules = [...draft.rulesPage.rules];
                        rules[idx] = { ...rule, icon };
                        setDraft({
                          ...draft,
                          rulesPage: { ...draft.rulesPage, rules },
                        });
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const rules = draft.rulesPage.rules.filter((_, i) => i !== idx);
                        setDraft({
                          ...draft,
                          rulesPage: { ...draft.rulesPage, rules },
                        });
                      }}
                      className="text-rose-500 p-1 rounded hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <BilingualInput
                    label="Rule Title"
                    value={rule.title}
                    onChange={(title) => {
                      const rules = [...draft.rulesPage.rules];
                      rules[idx] = { ...rule, title };
                      setDraft({
                        ...draft,
                        rulesPage: { ...draft.rulesPage, rules },
                      });
                    }}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Points (বাংলা — প্রতি লাইনে ১টি)
                      </label>
                      <textarea
                        rows={3}
                        value={rule.pointsBn.join('\n')}
                        onChange={(e) => {
                          const rules = [...draft.rulesPage.rules];
                          rules[idx] = {
                            ...rule,
                            pointsBn: e.target.value.split('\n'),
                          };
                          setDraft({
                            ...draft,
                            rulesPage: { ...draft.rulesPage, rules },
                          });
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        Points (English — 1 per line)
                      </label>
                      <textarea
                        rows={3}
                        value={rule.pointsEn.join('\n')}
                        onChange={(e) => {
                          const rules = [...draft.rulesPage.rules];
                          rules[idx] = {
                            ...rule,
                            pointsEn: e.target.value.split('\n'),
                          };
                          setDraft({
                            ...draft,
                            rulesPage: { ...draft.rulesPage, rules },
                          });
                        }}
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </SectionCard>
          </div>
        ) : (
          <div className="space-y-6">
            <SectionCard title="Terms Page Header & Contact Card">
              <BilingualInput
                label="Eyebrow"
                value={draft.termsPage.eyebrow}
                onChange={(eyebrow) =>
                  setDraft({ ...draft, termsPage: { ...draft.termsPage, eyebrow } })
                }
              />
              <BilingualInput
                label="Title"
                value={draft.termsPage.title}
                onChange={(title) =>
                  setDraft({ ...draft, termsPage: { ...draft.termsPage, title } })
                }
              />
              <BilingualInput
                label="Subtitle"
                multiline
                value={draft.termsPage.subtitle}
                onChange={(subtitle) =>
                  setDraft({ ...draft, termsPage: { ...draft.termsPage, subtitle } })
                }
              />
              <BilingualInput
                label="Last Updated Label"
                value={draft.termsPage.lastUpdated}
                onChange={(lastUpdated) =>
                  setDraft({
                    ...draft,
                    termsPage: { ...draft.termsPage, lastUpdated },
                  })
                }
              />
            </SectionCard>

            <SectionCard title="Terms & Policy Sections">
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    termsPage: {
                      ...draft.termsPage,
                      sections: [
                        ...draft.termsPage.sections,
                        {
                          icon: 'FileText',
                          title: { bn: 'নতুন ধারা', en: 'New Section' },
                          body: { bn: 'বিবরণ লিখুন।', en: 'Write policy text here.' },
                        },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 text-teal-700 text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" /> Add Section
              </button>
              {draft.termsPage.sections.map((sec, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-4 border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <IconSelect
                      value={sec.icon}
                      onChange={(icon) => {
                        const sections = [...draft.termsPage.sections];
                        sections[idx] = { ...sec, icon };
                        setDraft({
                          ...draft,
                          termsPage: { ...draft.termsPage, sections },
                        });
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const sections = draft.termsPage.sections.filter(
                          (_, i) => i !== idx
                        );
                        setDraft({
                          ...draft,
                          termsPage: { ...draft.termsPage, sections },
                        });
                      }}
                      className="text-rose-500 p-1 rounded hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <BilingualInput
                    label="Section Title"
                    value={sec.title}
                    onChange={(title) => {
                      const sections = [...draft.termsPage.sections];
                      sections[idx] = { ...sec, title };
                      setDraft({
                        ...draft,
                        termsPage: { ...draft.termsPage, sections },
                      });
                    }}
                  />
                  <BilingualInput
                    label="Section Body"
                    multiline
                    value={sec.body}
                    onChange={(body) => {
                      const sections = [...draft.termsPage.sections];
                      sections[idx] = { ...sec, body };
                      setDraft({
                        ...draft,
                        termsPage: { ...draft.termsPage, sections },
                      });
                    }}
                  />
                </div>
              ))}
            </SectionCard>
          </div>
        )}
      </div>
    </div>
  );
}
