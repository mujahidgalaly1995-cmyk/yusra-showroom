"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Category, Design, SiteSettings } from "@/lib/types";
import {
  langDir,
  translateStatic,
  type Lang,
  type StringKey,
} from "@/lib/i18n";
import {
  localizedLangOf,
  localizeCategory,
  localizeDesign,
  localizeSettings,
} from "@/lib/localize";

export type PublicStore = {
  settings: SiteSettings;
  categories: Category[];
  designs: Design[];
};

type SiteDataValue = {
  settings: SiteSettings;
  categories: Category[];
  designs: Design[];
  knownSlugs: ReadonlySet<string>;
  live: boolean;
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: StringKey) => string;
};

const SiteDataContext = createContext<SiteDataValue | null>(null);

const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(
  /\/+$/,
  "",
);
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const LANG_STORAGE_KEY = "mg-lang";

function published(designs: Design[]): Design[] {
  return designs.filter((design) => design.status === "published");
}

function normalize(input: unknown): PublicStore | null {
  if (!input || typeof input !== "object") return null;
  const value = input as Partial<PublicStore>;
  if (
    !value.settings ||
    !Array.isArray(value.categories) ||
    !Array.isArray(value.designs)
  ) {
    return null;
  }
  return {
    settings: value.settings,
    categories: value.categories,
    designs: published(value.designs),
  };
}

export default function SiteDataProvider({
  initial,
  children,
}: {
  initial: PublicStore;
  children: ReactNode;
}) {
  const [store, setStore] = useState<PublicStore>(() => ({
    ...initial,
    designs: published(initial.designs),
  }));
  const [live, setLive] = useState(false);
  const [lang, setLangState] = useState<Lang>("ckb");
  const knownSlugs = useMemo(
    () => new Set(initial.designs.map((design) => design.slug)),
    [initial.designs],
  );

  useEffect(() => {
    try {
      const saved = localizedLangOf(localStorage.getItem(LANG_STORAGE_KEY) ?? undefined);
      setLangState(saved);
    } catch {
      // storage unavailable
    }
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // storage unavailable
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "ckb" ? "ckb" : lang;
    document.documentElement.dir = langDir(lang);
  }, [lang]);

  const refresh = useCallback(async () => {
    if (!SUPABASE_URL || !SUPABASE_KEY) return;
    try {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/site_content?id=eq.store&select=data`,
        {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
          },
          cache: "no-store",
        },
      );
      if (!response.ok) return;
      const rows = (await response.json()) as Array<{ data?: unknown }>;
      const next = normalize(rows?.[0]?.data);
      if (next) {
        setStore(next);
        setLive(true);
      }
    } catch {
      // offline: keep the snapshot that was built with the site
    }
  }, []);

  useEffect(() => {
    void refresh();
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 60000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  const t = useCallback((key: StringKey) => translateStatic(key, lang), [lang]);

  const value = useMemo<SiteDataValue>(() => {
    const localized = localizeSettings(store.settings, lang);
    return {
      settings: localized,
      categories: store.categories.map((category) => localizeCategory(category, lang)),
      designs: store.designs.map((design) => localizeDesign(design, lang)),
      knownSlugs,
      live,
      lang,
      setLang,
      t,
    };
  }, [store, lang, knownSlugs, live, setLang, t]);

  return (
    <SiteDataContext.Provider value={value}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useLocalizedMetadata(title: string | null, description?: string | null) {
  useEffect(() => {
    if (!title && !description) return;
    const update = () => {
      if (title && document.title !== title) document.title = title;
      const meta = document.querySelector('meta[name="description"]');
      if (description && meta && meta.getAttribute("content") !== description) {
        meta.setAttribute("content", description);
      }
    };
    update();
    // Next.js can hydrate server metadata after localized content has mounted.
    const observer = new MutationObserver(update);
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["content"],
    });
    return () => observer.disconnect();
  }, [title, description]);
}

export function useSiteData(): SiteDataValue {
  const value = useContext(SiteDataContext);
  if (!value) {
    throw new Error("useSiteData must be used within SiteDataProvider");
  }
  return value;
}
