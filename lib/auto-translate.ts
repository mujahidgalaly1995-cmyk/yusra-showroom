import type { ContentItem, Design, SiteContent, SiteSettings } from "./types";
import { translateAll } from "./translate";

type Entry = Parameters<typeof translateAll>[0][number];

function addTranslation(
  entries: Entry[],
  base: string,
  ar: string | undefined,
  en: string | undefined,
  previousBase: string | undefined,
  apply: Entry["set"],
) {
  if (!base.trim()) return;
  const changed = previousBase !== undefined && previousBase !== base;
  const targets: ("ar" | "en")[] = [];
  if (changed || !ar?.trim()) targets.push("ar");
  if (changed || !en?.trim()) targets.push("en");
  if (targets.length) entries.push({ text: base, targets, set: apply });
}

export async function translateDesign(
  design: Design,
  previous?: Design,
): Promise<void> {
  const entries: Entry[] = [];

  const addField = (
    base: string,
    ar: string | undefined,
    en: string | undefined,
    previousBase: string | undefined,
    apply: (value: string, lang: "ar" | "en") => void,
  ) => {
    addTranslation(entries, base, ar, en, previousBase, apply);
  };

  addField(
    design.title,
    design.titleAr,
    design.titleEn,
    previous?.title,
    (value, lang) => {
      if (lang === "ar") design.titleAr = value;
      else design.titleEn = value;
    },
  );
  addField(
    design.summary,
    design.summaryAr,
    design.summaryEn,
    previous?.summary,
    (value, lang) => {
      if (lang === "ar") design.summaryAr = value;
      else design.summaryEn = value;
    },
  );
  addField(
    design.description,
    design.descriptionAr,
    design.descriptionEn,
    previous?.description,
    (value, lang) => {
      if (lang === "ar") design.descriptionAr = value;
      else design.descriptionEn = value;
    },
  );
  addField(
    design.location,
    design.locationAr,
    design.locationEn,
    previous?.location,
    (value, lang) => {
      if (lang === "ar") design.locationAr = value;
      else design.locationEn = value;
    },
  );

  addField(
    design.client,
    design.clientAr,
    design.clientEn,
    previous?.client,
    (value, lang) => {
      if (lang === "ar") design.clientAr = value;
      else design.clientEn = value;
    },
  );

  const servicesAr = [...(design.servicesAr ?? [])];
  const servicesEn = [...(design.servicesEn ?? [])];
  design.services.forEach((service, index) => {
    addField(
      service,
      design.servicesAr?.[index],
      design.servicesEn?.[index],
      previous?.services[index],
      (value, lang) => {
        if (lang === "ar") servicesAr[index] = value;
        else servicesEn[index] = value;
      },
    );
  });

  const previousImages = new Map(
    (previous?.images ?? []).map((image) => [image.id, image]),
  );
  design.images.forEach((image) => {
    addField(
      image.caption ?? "",
      image.captionAr,
      image.captionEn,
      previousImages.get(image.id)?.caption,
      (value, lang) => {
        if (lang === "ar") image.captionAr = value;
        else image.captionEn = value;
      },
    );
  });

  await translateAll(entries);
  if (servicesAr.length) {
    design.servicesAr = design.services.map((_, i) => servicesAr[i] ?? "");
  }
  if (servicesEn.length) {
    design.servicesEn = design.services.map((_, i) => servicesEn[i] ?? "");
  }
}

const SETTINGS_TEXT_FIELDS = [
  "tagline",
  "about",
  "heroTitle",
  "heroTitleAccent",
  "heroSubtitle",
  "workingHours",
] as const;

export async function translateSettings(
  settings: SiteSettings,
  previous?: SiteSettings,
): Promise<void> {
  const entries: Entry[] = [];
  const translated = settings.translations;

  SETTINGS_TEXT_FIELDS.forEach((field) => {
    addTranslation(
      entries,
      settings[field],
      translated?.ar?.[field],
      translated?.en?.[field],
      previous?.[field],
      (value, lang) => {
        settings.translations = settings.translations ?? {};
        settings.translations[lang] = settings.translations[lang] ?? {};
        Object.assign(settings.translations[lang], { [field]: value });
      },
    );
  });

  settings.stats.forEach((stat, index) => {
    addTranslation(
      entries,
      stat.label,
      stat.labelAr,
      stat.labelEn,
      previous?.stats[index]?.label,
      (value, lang) => {
        if (lang === "ar") stat.labelAr = value;
        else stat.labelEn = value;
      },
    );
  });

  const previousBranches = new Map(
    (previous?.branches ?? []).map((branch) => [branch.id, branch]),
  );
  settings.branches.forEach((branch) => {
    const previousBranch = previousBranches.get(branch.id);
    addTranslation(
      entries,
      branch.name,
      branch.nameAr,
      branch.nameEn,
      previousBranch?.name,
      (value, lang) => {
        if (lang === "ar") branch.nameAr = value;
        else branch.nameEn = value;
      },
    );
    addTranslation(
      entries,
      branch.address,
      branch.addressAr,
      branch.addressEn,
      previousBranch?.address,
      (value, lang) => {
        if (lang === "ar") branch.addressAr = value;
        else branch.addressEn = value;
      },
    );
    addTranslation(
      entries,
      branch.hours,
      branch.hoursAr,
      branch.hoursEn,
      previousBranch?.hours,
      (value, lang) => {
        if (lang === "ar") branch.hoursAr = value;
        else branch.hoursEn = value;
      },
    );
  });

  const content = settings.content;
  if (!content) {
    await translateAll(entries);
    return;
  }

  const previousContent = previous?.content;
  const previousString = (key: keyof SiteContent) => {
    const value = previousContent?.[key];
    return typeof value === "string" ? value : undefined;
  };
  const contentTranslations = content.translations;
  const localizedAr: Partial<SiteContent> = { ...contentTranslations?.ar };
  const localizedEn: Partial<SiteContent> = { ...contentTranslations?.en };

  const stringKeys = Object.keys(content).filter(
    (key): key is keyof SiteContent =>
      !["marquee", "values", "steps", "translations"].includes(key) &&
      typeof content[key as keyof SiteContent] === "string",
  );
  for (const key of stringKeys) {
    const source = content[key];
    if (typeof source !== "string" || !source.trim()) continue;
    addTranslation(
      entries,
      source,
      contentTranslations?.ar?.[key] as string | undefined,
      contentTranslations?.en?.[key] as string | undefined,
      previousString(key),
      (value, lang) => {
        const target = lang === "ar" ? localizedAr : localizedEn;
        Object.assign(target, { [key]: value });
      },
    );
  }

  content.marquee.forEach((item, index) => {
    addTranslation(
      entries,
      item,
      contentTranslations?.ar?.marquee?.[index],
      contentTranslations?.en?.marquee?.[index],
      previousContent?.marquee[index],
      (value, lang) => {
        const target = lang === "ar" ? localizedAr : localizedEn;
        const items = [...(target.marquee ?? [])];
        items[index] = value;
        target.marquee = items;
      },
    );
  });

  const translateItems = (
    base: ContentItem[],
    previousItems: ContentItem[] | undefined,
    lane: "values" | "steps",
    apply: (
      index: number,
      field: "title" | "text",
      lang: "ar" | "en",
      value: string,
    ) => void,
  ) => {
    const existingOf = (lang: "ar" | "en", index: number) =>
      (contentTranslations?.[lang]?.[lane] as ContentItem[] | undefined)?.[index];
    base.forEach((item, index) => {
      (["title", "text"] as const).forEach((field) => {
        addTranslation(
          entries,
          item[field],
          existingOf("ar", index)?.[field],
          existingOf("en", index)?.[field],
          previousItems?.[index]?.[field],
          (value, lang) => apply(index, field, lang, value),
        );
      });
    });
  };

  translateItems(
    content.values,
    previousContent?.values,
    "values",
    (index, field, lang, value) => {
      const target = (lang === "ar" ? localizedAr : localizedEn) as Partial<SiteContent>;
      const items = [...(target.values ?? [])];
      const existing = items[index] ?? { title: "", text: "" };
      items[index] =
        field === "title"
          ? { ...existing, title: value }
          : { ...existing, text: value };
      target.values = items;
    },
  );
  translateItems(
    content.steps,
    previousContent?.steps,
    "steps",
    (index, field, lang, value) => {
      const target = (lang === "ar" ? localizedAr : localizedEn) as Partial<SiteContent>;
      const items = [...(target.steps ?? [])];
      const existing = items[index] ?? { title: "", text: "" };
      items[index] =
        field === "title"
          ? { ...existing, title: value }
          : { ...existing, text: value };
      target.steps = items;
    },
  );

  await translateAll(entries);
  if (Object.keys(localizedAr).length > 0 || Object.keys(localizedEn).length > 0) {
    content.translations = {
      ...(content.translations ?? {}),
      ar: { ...(content.translations?.ar ?? {}), ...localizedAr },
      en: { ...(content.translations?.en ?? {}), ...localizedEn },
    };
  }
}

export async function translateCategoryName(
  category: { name: string; nameAr?: string; nameEn?: string },
  name?: string,
  previousName?: string,
): Promise<void> {
  const source = (name ?? category.name).trim();
  const entries: Entry[] = [];
  addTranslation(
    entries,
    source,
    category.nameAr,
    category.nameEn,
    previousName,
    (value, lang) => {
      if (lang === "ar") category.nameAr = value;
      else category.nameEn = value;
    },
  );
  await translateAll(entries);
}
