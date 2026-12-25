import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { apiFetch } from '@/lib/api';
import {
  DEFAULT_SITE_CONTENT,
  deepMergeContent,
  type BilingualText,
  type SiteContentData,
} from '@/lib/default-site-content';
import { useLanguage } from '@/components/LanguageProvider';

interface SiteContentContextValue {
  content: SiteContentData;
  loading: boolean;
  updatedAt: string | null;
  refreshContent: (tenant?: string) => Promise<void>;
  setContentDirect: (next: SiteContentData) => void;
  pick: (val?: BilingualText | string | null) => string;
}

const SiteContentContext = createContext<SiteContentContextValue>({
  content: DEFAULT_SITE_CONTENT,
  loading: false,
  updatedAt: null,
  refreshContent: async () => {},
  setContentDirect: () => {},
  pick: (val) => {
    if (!val) return '';
    return typeof val === 'string' ? val : val.bn || val.en || '';
  },
});

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const { lang } = useLanguage();
  const [content, setContent] = useState<SiteContentData>(DEFAULT_SITE_CONTENT);
  const [loading, setLoading] = useState(true);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const refreshContent = useCallback(async (tenant?: string) => {
    try {
      const qs = tenant ? `?tenant=${encodeURIComponent(tenant)}` : '';
      const res = await apiFetch(`/api/site-content${qs}`, { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json?.ok && json.content) {
          setContent(
            deepMergeContent(
              DEFAULT_SITE_CONTENT as unknown as Record<string, unknown>,
              json.content as Record<string, unknown>
            ) as unknown as SiteContentData
          );
          setUpdatedAt(json.updatedAt || null);
        }
      }
    } catch {
      // Keep default fallback content seamlessly
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  // Keep favicon/document brand updated when branding loads
  const pick = useCallback(
    (val?: BilingualText | string | null) => {
      if (!val) return '';
      if (typeof val === 'string') return val;
      return lang === 'en' ? val.en || val.bn || '' : val.bn || val.en || '';
    },
    [lang]
  );

  return (
    <SiteContentContext.Provider
      value={{
        content,
        loading,
        updatedAt,
        refreshContent,
        setContentDirect: setContent,
        pick,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  return useContext(SiteContentContext);
}
