import type { Lang } from "./i18n";
import type {
  Branch,
  Category,
  Design,
  DesignImage,
  SiteContent,
  SiteSettings,
  Stat,
} from "./types";
import { contentOf } from "./content";

function pick(base: string, ar?: string, en?: string, lang: Lang = "ckb") {
  if (lang === "ar" && ar) return ar;
  if (lang === "en" && en) return en;
  return base;
}

function englishDigits(value: string, lang: Lang) {
  if (lang !== "en") return value;
  return value.replace(/[٠-٩۰-۹]/g, (digit) =>
    String(digit.charCodeAt(0) - (digit >= "۰" ? 0x06f0 : 0x0660)),
  );
}

export function localizeStat(stat: Stat, lang: Lang): Stat {
  return {
    ...stat,
    value: englishDigits(stat.value, lang),
    label: pick(stat.label, stat.labelAr, stat.labelEn, lang),
  };
}

export function localizeBranch(branch: Branch, lang: Lang): Branch {
  return {
    ...branch,
    name: pick(branch.name, branch.nameAr, branch.nameEn, lang),
    address: pick(branch.address, branch.addressAr, branch.addressEn, lang),
    hours: pick(branch.hours, branch.hoursAr, branch.hoursEn, lang),
  };
}

export function localizeCategory(category: Category, lang: Lang): Category {
  return { ...category, name: pick(category.name, category.nameAr, category.nameEn, lang) };
}

export function localizeImage(image: DesignImage, lang: Lang): DesignImage {
  return {
    ...image,
    caption: pick(image.caption ?? "", image.captionAr, image.captionEn, lang),
  };
}

export function localizeDesign(design: Design, lang: Lang): Design {
  return {
    ...design,
    title: pick(design.title, design.titleAr, design.titleEn, lang),
    summary: pick(design.summary, design.summaryAr, design.summaryEn, lang),
    description: pick(
      design.description,
      design.descriptionAr,
      design.descriptionEn,
      lang,
    ),
    location: pick(design.location, design.locationAr, design.locationEn, lang),
    client: pick(design.client, design.clientAr, design.clientEn, lang),
    year: englishDigits(design.year, lang),
    area: lang === "en"
      ? englishDigits(design.area, lang).replace(/م(?=²|\s|$)/g, "m")
      : design.area,
    services:
      lang === "ar" && design.servicesAr?.length
        ? design.servicesAr
        : lang === "en" && design.servicesEn?.length
          ? design.servicesEn
          : design.services,
    images: design.images.map((image) => localizeImage(image, lang)),
  };
}

function localizeContentItems(
  base: SiteContent["values"],
  translated: SiteContent["values"] | undefined,
  lang: Lang,
) {
  if (!translated) return base;
  return base.map((item, index) => {
    const other = translated[index];
    if (!other) return item;
    return {
      title: other.title || item.title,
      text: other.text || item.text,
    };
  });
}

export function localizeContent(content: SiteContent, lang: Lang): SiteContent {
  if (lang === "ckb") return content;
  const translated = content.translations?.[lang];
  if (!translated) return content;
  const result: SiteContent = { ...content };
  for (const key of Object.keys(content) as (keyof SiteContent)[]) {
    if (key === "marquee" || key === "values" || key === "steps" || key === "translations")
      continue;
    const value = translated[key];
    if (typeof value === "string" && value) {
      Object.assign(result, { [key]: value });
    }
  }
  if (translated.marquee?.length) {
    result.marquee = content.marquee.map(
      (item, index) => translated.marquee?.[index] || item,
    );
  }
  result.values = localizeContentItems(content.values, translated.values, lang);
  result.steps = localizeContentItems(content.steps, translated.steps, lang);
  return result;
}

export function localizeSettings(
  settings: SiteSettings,
  lang: Lang,
): SiteSettings {
  if (lang === "ckb") return settings;
  const translated = settings.translations?.[lang];
  return {
    ...settings,
    establishedYear: englishDigits(settings.establishedYear ?? "", lang),
    tagline: translated?.tagline || settings.tagline,
    about: translated?.about || settings.about,
    heroTitle: translated?.heroTitle || settings.heroTitle,
    heroTitleAccent: translated?.heroTitleAccent || settings.heroTitleAccent,
    heroSubtitle: translated?.heroSubtitle || settings.heroSubtitle,
    workingHours: translated?.workingHours || settings.workingHours,
    stats: settings.stats.map((stat) => localizeStat(stat, lang)),
    branches: settings.branches.map((branch) => localizeBranch(branch, lang)),
    content: localizeContent(contentOf(settings), lang),
  };
}

export function localizedLangOf(value: string | undefined): Lang {
  return value === "ar" || value === "en" ? value : "ckb";
}
