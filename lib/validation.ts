import crypto from "node:crypto";
import { contentOf } from "./content";
import type {
  Branch,
  ContentItem,
  DesignImage,
  SiteContent,
  SiteSettings,
  Stat,
  Store,
} from "./types";
import { slugify } from "./utils";

function str(value: unknown, max = 5000): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export type NormalizedDesign = {
  title: string;
  titleAr?: string;
  titleEn?: string;
  slug: string;
  categoryId: string;
  summary: string;
  summaryAr?: string;
  summaryEn?: string;
  description: string;
  descriptionAr?: string;
  descriptionEn?: string;
  cover: string;
  images: DesignImage[];
  year: string;
  location: string;
  locationAr?: string;
  locationEn?: string;
  area: string;
  client: string;
  clientAr?: string;
  clientEn?: string;
  services: string[];
  servicesAr?: string[];
  servicesEn?: string[];
  featured: boolean;
  status: "published" | "draft";
};

export function parseDesignInput(
  body: unknown,
  store: Store,
  currentId?: string,
): { error?: string; value?: NormalizedDesign } {
  if (!body || typeof body !== "object") return { error: "داتای نادروست." };
  const data = body as Record<string, unknown>;

  const title = str(data.title, 140);
  if (title.length < 2) return { error: "ناونیشانی دیزاین پێویستە." };

  const categoryId = str(data.categoryId, 100);
  if (!store.categories.some((category) => category.id === categoryId)) {
    return { error: "تکایە پۆلێکی دروست هەڵبژێرە." };
  }

  const summary = str(data.summary, 300);
  if (summary.length < 5) return { error: "کورتەی دیزاین پێویستە." };

  const description = str(data.description, 8000);
  const rawImages = Array.isArray(data.images) ? data.images : [];
  const images: DesignImage[] = [];

  rawImages.forEach((item, index) => {
    if (!item || typeof item !== "object") return;
    const record = item as Record<string, unknown>;
    const url = str(record.url, 600);
    if (!url) return;
    const id = str(record.id, 100) || `img-${Date.now()}-${index}`;
    const caption = str(record.caption, 200);
    const image: DesignImage = caption ? { id, url, caption } : { id, url };
    const captionAr = str(record.captionAr, 200);
    const captionEn = str(record.captionEn, 200);
    if (captionAr) image.captionAr = captionAr;
    if (captionEn) image.captionEn = captionEn;
    images.push(image);
  });

  if (images.length === 0) return { error: "لانیکەم یەک وێنە زیاد بکە." };
  if (images.length > 40) return { error: "زۆرترین ٤٠ وێنە بۆ هەر دیزاینێک." };

  const coverUrl = str(data.cover, 600);
  const cover = images.some((image) => image.url === coverUrl)
    ? coverUrl
    : images[0].url;

  const baseSlug = slugify(str(data.slug, 120) || title);
  const taken = store.designs
    .filter((design) => design.id !== currentId)
    .map((design) => design.slug);
  let slug = baseSlug;
  let counter = 2;
  while (taken.includes(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  const services = Array.isArray(data.services)
    ? (data.services as unknown[])
        .map((service) => str(service, 80))
        .filter(Boolean)
        .slice(0, 20)
    : [];

  const value: NormalizedDesign = {
    title,
    slug,
    categoryId,
    summary,
    description,
    cover,
    images,
    year: str(data.year, 20),
    location: str(data.location, 120),
    area: str(data.area, 60),
    client: str(data.client, 120),
    services,
    featured: Boolean(data.featured),
    status: data.status === "draft" ? "draft" : "published",
  };

  const titleAr = str(data.titleAr, 140);
  const titleEn = str(data.titleEn, 140);
  const summaryAr = str(data.summaryAr, 300);
  const summaryEn = str(data.summaryEn, 300);
  const descriptionAr = str(data.descriptionAr, 8000);
  const descriptionEn = str(data.descriptionEn, 8000);
  const locationAr = str(data.locationAr, 120);
  const locationEn = str(data.locationEn, 120);
  if (titleAr) value.titleAr = titleAr;
  if (titleEn) value.titleEn = titleEn;
  if (summaryAr) value.summaryAr = summaryAr;
  if (summaryEn) value.summaryEn = summaryEn;
  if (descriptionAr) value.descriptionAr = descriptionAr;
  if (descriptionEn) value.descriptionEn = descriptionEn;
  if (locationAr) value.locationAr = locationAr;
  if (locationEn) value.locationEn = locationEn;
  const clientAr = str(data.clientAr, 120);
  const clientEn = str(data.clientEn, 120);
  if (clientAr) value.clientAr = clientAr;
  if (clientEn) value.clientEn = clientEn;
  for (const key of ["servicesAr", "servicesEn"] as const) {
    const translated = data[key];
    if (Array.isArray(translated)) {
      // Keep empty slots so translations stay aligned with their source service.
      value[key] = translated.slice(0, 20).map((service) => str(service, 80));
    }
  }

  return { value };
}

const CONTENT_LIMITS: Partial<Record<keyof SiteContent, number>> = {
  heroEyebrow: 120,
  heroPrimaryCta: 60,
  heroSecondaryCta: 60,
  heroFloatTitle: 80,
  heroFloatText: 160,
  featuredEyebrow: 80,
  featuredTitle: 140,
  featuredText: 400,
  featuredLink: 60,
  categoriesEyebrow: 80,
  categoriesTitle: 140,
  categoriesLink: 60,
  branchesEyebrow: 80,
  branchesTitle: 140,
  branchesText: 400,
  branchesLink: 60,
  ctaEyebrow: 100,
  ctaTitle: 160,
  ctaText: 500,
  ctaButton: 60,
  aboutEyebrow: 80,
  aboutTitle: 200,
  aboutTitleAccent: 160,
  aboutLink: 60,
  aboutTag: 80,
  aboutPageTitle: 200,
  storyEyebrow: 80,
  storyTitle: 200,
  storyText: 1000,
  valuesEyebrow: 80,
  valuesTitle: 160,
  processEyebrow: 80,
  processTitle: 160,
  processText: 400,
  experienceEyebrow: 80,
  experienceTitle: 200,
  experienceText: 800,
  aboutCtaEyebrow: 100,
  aboutCtaTitle: 200,
  aboutCtaText: 400,
  aboutCtaButton: 60,
  contactPageTitle: 200,
  contactPageSubtitle: 500,
  contactFormTitle: 120,
  contactFormSubtitle: 300,
  contactBranchesEyebrow: 80,
  contactBranchesTitle: 160,
  contactBranchesText: 400,
  contactMapEyebrow: 80,
  contactMapTitle: 160,
  designsPageEyebrow: 80,
  designsPageTitle: 160,
  designsPageSubtitle: 500,
  headerCta: 40,
  footerCtaTitle: 160,
  footerCtaText: 400,
  footerCtaButton: 60,
  footerNote: 200,
};

function parseContentItems(
  raw: unknown,
  max: number,
  preserveSlots = false,
): ContentItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") {
        return preserveSlots ? { title: "", text: "" } : null;
      }
      const record = item as Record<string, unknown>;
      const title = str(record.title, 120);
      const text = str(record.text, 500);
      return title || text || preserveSlots ? { title, text } : null;
    })
    .filter((item): item is ContentItem => item !== null)
    .slice(0, max);
}

function parseContent(raw: unknown, fallback: SiteContent): SiteContent {
  const data =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const result: SiteContent = { ...fallback };

  for (const key of Object.keys(CONTENT_LIMITS) as (keyof SiteContent)[]) {
    if (typeof data[key] === "string") {
      Object.assign(result, { [key]: str(data[key], CONTENT_LIMITS[key]) });
    }
  }

  if (Array.isArray(data.marquee)) {
    result.marquee = (data.marquee as unknown[])
      .map((item) => str(item, 80))
      .filter(Boolean)
      .slice(0, 12);
  }
  if (Array.isArray(data.values)) {
    result.values = parseContentItems(data.values, 6);
  }
  if (Array.isArray(data.steps)) {
    result.steps = parseContentItems(data.steps, 6);
  }

  if (data.translations && typeof data.translations === "object") {
    const rawTranslations = data.translations as Record<string, unknown>;
    const translations: NonNullable<SiteContent["translations"]> = {};
    for (const lang of ["ar", "en"] as const) {
      const entry = rawTranslations[lang];
      if (!entry || typeof entry !== "object") continue;
      const record = entry as Record<string, unknown>;
      const localized: Partial<SiteContent> = {};
      for (const key of Object.keys(CONTENT_LIMITS) as (keyof SiteContent)[]) {
        if (typeof record[key] === "string") {
          Object.assign(localized, {
            [key]: str(record[key], CONTENT_LIMITS[key] ?? 5000),
          });
        }
      }
      if (Array.isArray(record.marquee)) {
        localized.marquee = record.marquee.slice(0, 12).map((item) => str(item, 80));
      }
      if (Array.isArray(record.values)) {
        localized.values = parseContentItems(record.values, 6, true);
      }
      if (Array.isArray(record.steps)) {
        localized.steps = parseContentItems(record.steps, 6, true);
      }
      translations[lang] = localized;
    }
    result.translations = translations;
  }

  return result;
}

export function parseSettings(
  body: unknown,
  current: SiteSettings,
): { error?: string; value?: SiteSettings } {
  if (!body || typeof body !== "object") return { error: "داتای نادروست." };
  const data = body as Record<string, unknown>;

  const brandName = str(data.brandName, 80) || current.brandName;
  const brandLatin = str(data.brandLatin, 80) || current.brandLatin;
  const establishedYear =
    "establishedYear" in data
      ? str(data.establishedYear, 4)
          .replace(/[^0-9]/g, "")
          .slice(0, 4)
      : current.establishedYear ?? "";
  const logo = "logo" in data ? str(data.logo, 600) : current.logo || "";
  const tagline = str(data.tagline, 300);
  const about = str(data.about, 4000);
  const heroTitle = str(data.heroTitle, 160);
  const heroTitleAccent = str(data.heroTitleAccent, 160);
  const heroSubtitle = str(data.heroSubtitle, 500);

  const heroImages = Array.isArray(data.heroImages)
    ? (data.heroImages as unknown[])
        .map((url) => str(url, 600))
        .filter(Boolean)
        .slice(0, 6)
    : current.heroImages;

  const phones = Array.isArray(data.phones)
    ? (data.phones as unknown[])
        .map((phone) => str(phone, 40))
        .filter(Boolean)
        .slice(0, 5)
    : current.phones;

  const stats: Stat[] = Array.isArray(data.stats)
    ? (data.stats as unknown[])
        .map((item) => {
          if (!item || typeof item !== "object") return null;
          const record = item as Record<string, unknown>;
          const value = str(record.value, 20);
          const label = str(record.label, 80);
          if (!value || !label) return null;
          const stat: Stat = { value, label };
          const existing = current.stats.find((item) => item.value === value && item.label === label);
          const labelAr = str(record.labelAr, 80) || existing?.labelAr || "";
          const labelEn = str(record.labelEn, 80) || existing?.labelEn || "";
          if (labelAr) stat.labelAr = labelAr;
          if (labelEn) stat.labelEn = labelEn;
          return stat;
        })
        .filter((item): item is Stat => item !== null)
        .slice(0, 6)
    : current.stats;

  const branches: Branch[] = Array.isArray(data.branches)
    ? (data.branches as unknown[])
        .map((item) => {
          if (!item || typeof item !== "object") return null;
          const record = item as Record<string, unknown>;
          const name = str(record.name, 80);
          const address = str(record.address, 300);
          if (!name) return null;
          const id = str(record.id, 80) || crypto.randomUUID();
          const branch: Branch = {
            id,
            name,
            address,
            phone: str(record.phone, 40),
            hours: str(record.hours, 120),
            mapUrl: str(record.mapUrl, 600),
          };
          const existing = current.branches.find((item) => item.id === id);
          const nameAr = str(record.nameAr, 80) || existing?.nameAr || "";
          const nameEn = str(record.nameEn, 80) || existing?.nameEn || "";
          const addressAr = str(record.addressAr, 300) || existing?.addressAr || "";
          const addressEn = str(record.addressEn, 300) || existing?.addressEn || "";
          const hoursAr = str(record.hoursAr, 120) || existing?.hoursAr || "";
          const hoursEn = str(record.hoursEn, 120) || existing?.hoursEn || "";
          if (nameAr) branch.nameAr = nameAr;
          if (nameEn) branch.nameEn = nameEn;
          if (addressAr) branch.addressAr = addressAr;
          if (addressEn) branch.addressEn = addressEn;
          if (hoursAr) branch.hoursAr = hoursAr;
          if (hoursEn) branch.hoursEn = hoursEn;
          return branch;
        })
        .filter((item): item is Branch => item !== null)
        .slice(0, 12)
    : current.branches;

  return {
    value: {
      brandName,
      brandLatin,
      establishedYear,
      logo,
      tagline,
      about,
      heroTitle,
      heroTitleAccent,
      heroSubtitle,
      heroImages,
      phones,
      email: str(data.email, 120),
      whatsapp: str(data.whatsapp, 40),
      instagram: str(data.instagram, 300),
      facebook: str(data.facebook, 300),
      tiktok: str(data.tiktok, 300),
      workingHours: str(data.workingHours, 160),
      stats,
      branches,
      content: parseContent(data.content, contentOf(current)),
      translations: current.translations,
    },
  };
}
